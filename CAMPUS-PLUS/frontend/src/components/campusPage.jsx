
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  Plus,
  ImagePlus,
  ShoppingBag,
  Sparkles,
  X,
  MessageCircle,
  Facebook,
} from "lucide-react";
import { createListing, getListings } from "../services/listings.js";
import "./campusPage.css";

const configs = {
  market: {
    eyebrow: "CAMPUS MARKET · ACHETER & VENDRE",
    title: "Le bon produit, au bon endroit.",
    description: "Achète et vends des articles au sein de la communauté étudiante.",
    button: "Publier un produit",
    fields: ["title", "category", "location", "price", "description"],
    categories: ["Études", "Mode", "Électronique"],
  },
  skills: {
    eyebrow: "CAMPUS SKILLS · VALORISER SES TALENTS",
    title: "Tes compétences ont de la valeur.",
    description: "Découvre les talents et les services proposés par les étudiants.",
    button: "Proposer un service",
    fields: ["title", "category", "location", "price", "description"],
    categories: ["Design", "Informatique", "Éducation", "Création"],
  },
  opportunities: {
    eyebrow: "CAMPUS OPPORTUNITÉS · CONSTRUIRE SON AVENIR",
    title: "La prochaine étape commence ici.",
    description: "Explore les stages, emplois, projets et collaborations.",
    button: "Publier une opportunité",
    fields: ["title", "organization", "category", "location", "deadline", "companyWhatsappNumber", "companyFacebookUsername", "description"],
    optionalFields: ["companyWhatsappNumber", "companyFacebookUsername"],
    categories: ["Stage", "Emploi", "Projet", "Collaboration"],
  },
};

const labels = {
  title: "Titre",
  organization: "Organisation",
  category: "Catégorie",
  location: "Localisation",
  price: "Prix ou tarif",
  deadline: "Date limite",
  description: "Description",
  companyWhatsappNumber: "WhatsApp officiel de l’entreprise (facultatif)",
  companyFacebookUsername: "Facebook de l’entreprise (facultatif, sans @)",
};

function ContactLinks({ contact, label }) {
  const hasLinks = contact?.whatsappUrl || contact?.facebookUrl;
  if (!hasLinks) return null;
  return (
    <div className="campus-contact-group">
      <span className="campus-contact-label">{label}</span>
      <div className="campus-contact-actions">
        {contact.whatsappUrl && <a className="campus-contact-button whatsapp" href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> WhatsApp</a>}
        {contact.facebookUrl && <a className="campus-contact-button facebook" href={contact.facebookUrl} target="_blank" rel="noopener noreferrer"><Facebook size={15} /> Facebook</a>}
      </div>
    </div>
  );
}

export default function CampusPage({ type }) {
  const config = configs[type];
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({});
  const [photo, setPhoto] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError("");

    getListings(type, { signal: controller.signal })
      .then(setItems)
      .catch((loadError) => {
        if (loadError.name !== "AbortError") setLoadError(loadError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [type, reloadKey]);

  useEffect(() => {
    if (!selectedListing) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedListing(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedListing]);

  if (!config) return null;
  const optionalFields = config.optionalFields || [];

  function updateField(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setSubmitError("");
    if (!file.type.startsWith("image/")) {
      setSubmitError("Choisis un fichier image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError("La photo ne doit pas dépasser 5 Mo.");
      event.target.value = "";
      return;
    }
    setPhotoFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhoto(reader.result);
    };
    reader.onerror = () => setSubmitError("Impossible de lire cette image.");
    reader.readAsDataURL(file);
  }

  async function publish(event) {
    event.preventDefault();
    setSubmitError("");
    setNeedsLogin(false);

    const required = config.fields.filter((field) => field !== "description" && !optionalFields.includes(field));
    const missing = required.some((field) => !form[field]?.trim());

    if (missing) {
      setSubmitError("Merci de remplir tous les champs obligatoires.");
      return;
    }

    if (!localStorage.getItem("campus_token")) {
      setNeedsLogin(true);
      setSubmitError("Connecte-toi pour publier une annonce.");
      return;
    }

    setPublishing(true);
    try {
      const listing = await createListing(type, {
        ...form,
        ...(type === "opportunities"
          ? {
              category: form.category,
              deadline: form.deadline,
            }
          : {}),
      }, photoFile ? [photoFile] : []);
      setItems((previous) => [{ ...listing, image: listing.image || photo }, ...previous]);
      setForm({});
      setPhoto("");
      setPhotoFile(null);
      setShowForm(false);
    } catch (publishError) {
      if (publishError.status === 401) {
        localStorage.removeItem("campus_token");
        setNeedsLogin(true);
        setSubmitError("Ta session a expiré. Connecte-toi à nouveau pour publier.");
      } else {
        setSubmitError(publishError.message);
      }
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className={`campus-page ${type}`}>
      <section className="campus-hero">
        <div className="campus-hero-copy">
          <span className="campus-eyebrow">{config.eyebrow}</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>

          <button className="campus-primary" onClick={() => setShowForm(!showForm)}>
            <Plus size={18} />
            {config.button}
          </button>
        </div>
        <div className="campus-hero-art" aria-label="Illustration CAMPUS+ Market, Skills et Opportunités">
          <div className="campus-art-orbit campus-art-orbit-one" />
          <div className="campus-art-orbit campus-art-orbit-two" />
          <div className="campus-art-center">
            <span>C+</span>
            <small>CONNECT · TRADE · GROW</small>
          </div>
          <div className="campus-art-rotating-items">
            <div className="campus-float-card campus-float-card-top">
              <ShoppingBag size={19} />
              <span>Market</span>
            </div>
            <div className="campus-float-card campus-float-card-side">
              <Sparkles size={19} />
              <span>Skills</span>
            </div>
            <div className="campus-float-card campus-float-card-bottom">
              <BriefcaseBusiness size={19} />
              <span>Opportunités</span>
            </div>
          </div>
        </div>
      </section>

      {showForm && (
        <form className="campus-form" onSubmit={publish}>
          <div className="form-heading">
            <div>
              <span className="campus-eyebrow">NOUVELLE PUBLICATION</span>
              <h2>{config.button}</h2>
            </div>
            <button type="button" className="close-form" onClick={() => setShowForm(false)}>
              <X />
            </button>
          </div>

          <div className="campus-fields">
            {config.fields.map((field) => (
              <label key={field} className={field === "description" ? "full-field" : ""}>
                {labels[field]}
                {field === "category" ? (
                  <select
                    value={form[field] || ""}
                    onChange={(e) => updateField(field, e.target.value)}
                    required
                  >
                    <option value="">Choisir une catégorie</option>
                    {config.categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                ) : field === "description" ? (
                  <textarea
                    value={form[field] || ""}
                    onChange={(e) => updateField(field, e.target.value)}
                    placeholder="Ajoute quelques détails..."
                    rows="4"
                  />
                ) : (
                  <input
                    type={field === "deadline" ? "date" : field === "price" ? "number" : field.toLowerCase().includes("whatsapp") ? "tel" : "text"}
                    min={field === "price" ? "1" : undefined}
                    step={field === "price" ? "1" : undefined}
                    value={form[field] || ""}
                    onChange={(e) => updateField(field, e.target.value)}
                    placeholder={field.toLowerCase().includes("whatsapp") ? "+237 6XX XXX XXX" : field.toLowerCase().includes("facebook") ? "Nom du compte sans @" : `Saisir ${labels[field].toLowerCase()}`}
                    required={!optionalFields.includes(field)}
                  />
                )}
              </label>
            ))}
          </div>

          <label className="photo-input">
            <ImagePlus size={22} />
            <span>{photo ? "Changer la photo" : "Ajouter une photo (5 Mo maximum)"}</span>
            <input type="file" accept="image/*" onChange={handlePhotoChange} />
          </label>

          {photo && (
            <img className="form-photo-preview" src={photo} alt="Aperçu de la photo sélectionnée" />
          )}
          <p className="photo-storage-note">
            La photo sera stockée sur Cloudinary et restera visible après rechargement.
          </p>

          {submitError && (
            <p className="form-error" role="alert">
              {submitError}{" "}
              {needsLogin && (
                <Link to="/connexion">Se connecter</Link>
              )}
            </p>
          )}

          <button className="campus-primary" type="submit" disabled={publishing}>
            {publishing ? "Publication..." : "Publier"}
          </button>
        </form>
      )}

      <section className="campus-listings">
        <div className="listings-heading">
          <div>
            <span className="campus-eyebrow">DÉCOUVRIR</span>
            <h2>
              {type === "market"
                ? "Les produits disponibles"
                : type === "skills"
                ? "Les talents du campus"
                : "Les opportunités à saisir"}
            </h2>
          </div>
          <span className="listing-total">
            {loading ? "Chargement..." : `${items.length} publication(s)`}
          </span>
        </div>

        {loadError && (
          <div className="form-error" role="alert">
            <p>{loadError}</p>
            <button
              className="campus-primary"
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Réessayer
            </button>
          </div>
        )}

        <div className="campus-grid">
          {items.map((item) => (
            <article className="campus-card" key={item.id}>
              <div className="card-image">
                {item.image ? (
                  <img src={item.image} alt={item.title} />
                ) : (
                  <div className="image-placeholder">
                    <ImagePlus size={30} />
                    <span>Sans photo</span>
                  </div>
                )}
                <span className="card-category">{item.category}</span>
              </div>

              <div className="card-content">
                {type === "skills" && (
                  <p className="card-owner">Proposé par {item.name}</p>
                )}

                {type === "opportunities" && (
                  <p className="card-owner">{item.organization}</p>
                )}

                <h3>{item.title}</h3>
                <p className="card-description">{item.description}</p>

                <p className="card-location">
                  <MapPin size={15} />
                  {item.location}
                </p>

                {type === "market" && (
                  <strong className="card-price">{Number(item.price).toLocaleString("fr-FR")} FCFA</strong>
                )}
                {type === "skills" && (
                  <strong className="card-price">
                    {item.price === null
                      ? "Tarif à convenir"
                      : `${Number(item.price).toLocaleString("fr-FR")} FCFA`}
                  </strong>
                )}
                {type === "opportunities" && (
                  <p className="card-deadline">
                    Date limite : {item.deadline
                      ? new Date(`${item.deadline}T00:00:00`).toLocaleDateString("fr-FR")
                      : "Non précisée"}
                  </p>
                )}

                {type === "opportunities" ? (
                  <div className="campus-opportunity-contacts">
                    <ContactLinks contact={item.publisherContact} label={`Contacter le publieur${item.publisherName ? ` · ${item.publisherName}` : ""}`} />
                    <ContactLinks contact={item.companyContact} label={`Contacter l’entreprise · ${item.organization || "Organisation"}`} />
                  </div>
                ) : (
                  <ContactLinks contact={item.contact} label={type === "market" ? `Contacter le vendeur${item.sellerName ? ` · ${item.sellerName}` : ""}` : `Contacter le prestataire${item.name ? ` · ${item.name}` : ""}`} />
                )}

                <button
                  type="button"
                  className="card-action"
                  onClick={() => setSelectedListing(item)}
                >
                  {type === "market"
                    ? "Voir le produit"
                    : type === "skills"
                    ? "Découvrir le service"
                    : "Voir l'opportunité"}
                </button>
              </div>
            </article>
          ))}
        </div>

        {!loading && !loadError && items.length === 0 && (
          <div className="empty-state">
            <ImagePlus size={32} />
            <h3>Aucune publication pour le moment</h3>
            <p>Sois le premier à publier dans cet espace !</p>
          </div>
        )}
      </section>

      {selectedListing && (
        <div
          className="listing-photo-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo de ${selectedListing.title}`}
          onClick={() => setSelectedListing(null)}
        >
          <button
            type="button"
            className="listing-photo-modal-close"
            aria-label="Fermer l’aperçu"
            onClick={() => setSelectedListing(null)}
          >
            <X size={24} />
          </button>
          <div
            className="listing-photo-modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            {selectedListing.image ? (
              <img
                className="listing-photo-full"
                src={selectedListing.image}
                alt={selectedListing.title}
              />
            ) : (
              <div className="listing-photo-modal-empty">
                <ImagePlus size={36} />
                <span>Aucune photo pour cette publication.</span>
              </div>
            )}
            <p>{selectedListing.title}</p>
          </div>
        </div>
      )}
    </div>
  );
}
