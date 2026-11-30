import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  ArrowLeft,
  Camera,
  UserRound,
  Mail,
  Phone,
  Pencil,
  Save,
  X,
  ShoppingBag,
  Sparkles,
  BriefcaseBusiness,
  ArrowUpRight,
  LogOut,
  LoaderCircle,
  Trash2
} from "lucide-react";

import { deleteMyListing, getMyListings } from "../../services/listings.js";
import {
  getCurrentUser,
  signOut,
  updateProfile,
  uploadProfilePhoto
} from "../../services/auth.js";
import "./Profile.css";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingListings, setLoadingListings] = useState(true);
  const [myListings, setMyListings] = useState({
    products: [],
    services: [],
    opportunities: []
  });
  const [deletingListingId, setDeletingListingId] = useState("");
  const [listingMessage, setListingMessage] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    whatsappNumber: "",
    facebookUsername: "",
    showWhatsapp: true,
    showFacebook: true,
    filiere: ""
  });

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((data) => {
        if (!active) return;

        setUser(data);
        setForm({
          fullName: data?.fullName || "",
          email: data?.email || "",
          phone: data?.phone || "",
          whatsappNumber: data?.whatsappNumber || "",
          facebookUsername: data?.facebookUsername || "",
          showWhatsapp: data?.showWhatsapp ?? true,
          showFacebook: data?.showFacebook ?? true,
          filiere: data?.filiere || ""
        });
      })
      .catch(() => {
        if (active) navigate("/connexion", { replace: true });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    let active = true;
    getMyListings()
      .then((listings) => {
        if (active) setMyListings(listings);
      })
      .catch((error) => {
        if (active) setListingMessage(error.message || "Impossible de charger tes publications.");
      })
      .finally(() => {
        if (active) setLoadingListings(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const input = event.currentTarget;

    if (!file.type.startsWith("image/")) {
      setMessage("Choisis un fichier image valide.");
      input.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("La photo ne doit pas dépasser 5 Mo.");
      input.value = "";
      return;
    }

    setUploadingPhoto(true);
    setMessage("");
    try {
      const avatarUrl = await uploadProfilePhoto(file);
      setUser((current) => ({ ...current, avatarUrl }));
      setMessage("Photo de profil enregistrée.");
    } catch (error) {
      setMessage(error.message || "Impossible d'enregistrer la photo.");
    } finally {
      setUploadingPhoto(false);
      input.value = "";
    }
  }

  function handleFieldChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSave() {
    try {
      setMessage("");
      const updatedUser = await updateProfile(form);
      setUser(updatedUser);
      setForm({
        fullName: updatedUser.fullName || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
        whatsappNumber: updatedUser.whatsappNumber || "",
        facebookUsername: updatedUser.facebookUsername || "",
        showWhatsapp: updatedUser.showWhatsapp ?? true,
        showFacebook: updatedUser.showFacebook ?? true,
        filiere: updatedUser.filiere || ""
      });
      setEditing(false);
      setMessage("Profil enregistré avec succès.");
    } catch (error) {
      setMessage(error.message || "Impossible d'enregistrer les modifications.");
    }
  }

  async function handleDeleteListing(listing) {
    const confirmed = window.confirm(
      `Supprimer « ${listing.title} » et ses photos de Cloudinary ?`,
    );
    if (!confirmed) return;

    setDeletingListingId(listing.id);
    setListingMessage("");
    try {
      await deleteMyListing(listing.resource, listing.id);
      setMyListings((current) => ({
        ...current,
        [listing.resource]: current[listing.resource].filter((item) => item.id !== listing.id),
      }));
      setListingMessage("Publication et photos supprimées.");
    } catch (error) {
      setListingMessage(error.message || "Impossible de supprimer cette publication.");
    } finally {
      setDeletingListingId("");
    }
  }

  function handleLogout() {
    signOut();
    navigate("/connexion", { replace: true });
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <LoaderCircle className="profile-spinner" />
        Chargement de ton profil...
      </div>
    );
  }

  if (!user) return null;

  const firstName = user.fullName?.trim().split(" ")[0] || "Étudiant";
  const initials = user.fullName
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "E";

  const publications = [
    {
      title: "Mes produits",
      description: "Retrouve les annonces que tu as publiées sur le Market.",
      icon: ShoppingBag,
      color: "orange",
      link: "/market"
    },
    {
      title: "Mes compétences",
      description: "Présente tes services et les talents que tu proposes.",
      icon: Sparkles,
      color: "purple",
      link: "/skills"
    },
    {
      title: "Mes opportunités",
      description: "Retrouve les opportunités et projets que tu as publiés.",
      icon: BriefcaseBusiness,
      color: "green",
      link: "/opportunities"
    }
  ];

  const managedListings = [
    ...myListings.products.map((item) => ({ ...item, resource: "products", resourceLabel: "Produit" })),
    ...myListings.services.map((item) => ({ ...item, resource: "services", resourceLabel: "Service" })),
    ...myListings.opportunities.map((item) => ({ ...item, resource: "opportunities", resourceLabel: "Opportunité" }))
  ];

  return (
    <section className="student-profile">
      <div className="profile-container">
        <header className="profile-top">
          <Link to="/" className="profile-brand">
            <span className="profile-logo">
              <GraduationCap size={25} />
            </span>
            <span>CAMPUS<span>+</span></span>
          </Link>

          <div className="profile-top-actions">
            <Link to="/dashboard" className="profile-back">
              <ArrowLeft size={16} />
              <span>Mon espace</span>
            </Link>
            <button className="profile-logout" onClick={handleLogout}>
              <LogOut size={17} />
              <span>Déconnexion</span>
            </button>
          </div>
        </header>

        <div className="profile-heading">
          <div>
            <span className="profile-eyebrow">TON ESPACE PERSONNEL</span>
            <h1>Mon profil étudiant</h1>
            <p>Bonjour {firstName}, retrouve ici tes informations et ton activité sur CAMPUS+.</p>
          </div>
        </div>

        <div className="profile-main-grid">
          <section className="profile-panel profile-personal-panel">
            <div className="profile-photo-row">
              <div className="profile-photo">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Photo de profil" />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <div className="profile-photo-info">
                <span className="profile-label">PHOTO DE PROFIL</span>
                <h2>{user.fullName || "Étudiant CAMPUS+"}</h2>
                <p>Une photo permet aux autres étudiants de mieux te reconnaître.</p>
                <label className="profile-upload-button">
                  <Camera size={16} />
                  {uploadingPhoto ? "Envoi en cours..." : "Modifier la photo"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    disabled={uploadingPhoto}
                  />
                </label>
              </div>
            </div>

            <div className="profile-panel-heading">
              <div>
                <span className="profile-eyebrow">MES COORDONNÉES</span>
                <h2>Informations personnelles</h2>
              </div>

              {!editing ? (
                <button
                  className="profile-edit-button"
                  onClick={() => {
                    setMessage("");
                    setEditing(true);
                  }}
                >
                  <Pencil size={15} />
                  Modifier
                </button>
              ) : (
                <button
                  className="profile-cancel-button"
                  onClick={() => {
                    setForm({
                      fullName: user.fullName || "",
                      email: user.email || "",
                      phone: user.phone || "",
                      whatsappNumber: user.whatsappNumber || "",
                      facebookUsername: user.facebookUsername || "",
                      showWhatsapp: user.showWhatsapp ?? true,
                      showFacebook: user.showFacebook ?? true,
                      filiere: user.filiere || ""
                    });
                    setEditing(false);
                    setMessage("");
                  }}
                >
                  <X size={15} />
                  Annuler
                </button>
              )}
            </div>

            <div className="profile-fields">
              <label className="profile-field">
                <span>Nom complet</span>
                <div className="profile-input-wrap">
                  <UserRound size={17} />
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleFieldChange}
                    readOnly={!editing}
                  />
                </div>
              </label>

              <label className="profile-field">
                <span>Adresse e-mail</span>
                <div className="profile-input-wrap">
                  <Mail size={17} />
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleFieldChange}
                    readOnly={!editing}
                  />
                </div>
              </label>

              <label className="profile-field">
                <span>Téléphone</span>
                <div className="profile-input-wrap">
                  <Phone size={17} />
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleFieldChange}
                    readOnly={!editing}
                    placeholder="Ton numéro de téléphone"
                  />
                </div>
              </label>

              <label className="profile-field">
                <span>Numéro WhatsApp (obligatoire)</span>
                <div className="profile-input-wrap">
                  <Phone size={17} />
                  <input name="whatsappNumber" type="tel" value={form.whatsappNumber} onChange={handleFieldChange} readOnly={!editing} placeholder="+237 6XX XXX XXX" />
                </div>
              </label>

              <label className="profile-field">
                <span>Nom d’utilisateur Facebook (facultatif)</span>
                <div className="profile-input-wrap">
                  <input name="facebookUsername" value={form.facebookUsername} onChange={handleFieldChange} readOnly={!editing} placeholder="Sans @" />
                </div>
              </label>

              <div className="profile-field profile-visibility-field">
                <span>Afficher mes contacts sur mes publications</span>
                <div className="profile-visibility-options">
                  <label><input type="checkbox" name="showWhatsapp" checked={Boolean(form.showWhatsapp)} disabled={!editing} onChange={(event) => setForm((current) => ({ ...current, showWhatsapp: event.target.checked }))} /> WhatsApp</label>
                  <label><input type="checkbox" name="showFacebook" checked={Boolean(form.showFacebook)} disabled={!editing} onChange={(event) => setForm((current) => ({ ...current, showFacebook: event.target.checked }))} /> Facebook</label>
                </div>
              </div>

              <label className="profile-field">
                <span>Filière / Formation</span>
                <div className="profile-input-wrap">
                  <GraduationCap size={17} />
                  <input
                    name="filiere"
                    value={form.filiere}
                    onChange={handleFieldChange}
                    readOnly={!editing}
                    placeholder="Ex. : Informatique, Gestion, Marketing..."
                  />
                </div>
              </label>
            </div>

            {editing && (
              <button className="profile-save-button" onClick={handleSave}>
                <Save size={16} />
                Enregistrer les modifications
              </button>
            )}

            {message && <p className="profile-message">{message}</p>}
          </section>

          <aside className="profile-stats-panel">
            <span className="profile-stats-eyebrow">MON ACTIVITÉ CAMPUS+</span>
            <h2>Mon évolution</h2>
            <p className="profile-stats-description">
              Le récapitulatif de tes publications apparaîtra ici.
            </p>

            <div className="profile-stats-grid">
              <div className="profile-stat">
                <span className="profile-stat-number">—</span>
                <span>Produits</span>
              </div>
              <div className="profile-stat">
                <span className="profile-stat-number">—</span>
                <span>Services</span>
              </div>
              <div className="profile-stat">
                <span className="profile-stat-number">—</span>
                <span>Opportunités</span>
              </div>
            </div>

            <div className="profile-member-tag">MEMBRE CAMPUS+</div>
          </aside>
        </div>

        <section className="profile-publications">
          <div className="profile-section-heading">
            <div>
              <span className="profile-eyebrow">MON UNIVERS</span>
              <h2>Mes publications</h2>
              <p>Accède à tes espaces pour retrouver et gérer tes annonces.</p>
            </div>
          </div>

          <div className="profile-publication-grid">
            {publications.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  to={item.link}
                  className="profile-publication-card"
                  key={item.title}
                >
                  <div className={`profile-publication-icon ${item.color}`}>
                    <Icon size={23} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <span className="profile-publication-link">
                    Accéder à mon espace <ArrowUpRight size={16} />
                  </span>
                </Link>
              );
            })}
          </div>

          <section className="profile-managed-listings" aria-labelledby="managed-listings-title">
            <div className="profile-managed-heading">
              <h3 id="managed-listings-title">Gérer mes publications</h3>
              <span>{managedListings.length}</span>
            </div>
            {listingMessage && <p className="profile-message" role="status">{listingMessage}</p>}
            {loadingListings ? (
              <p className="profile-listings-empty">Chargement de tes publications...</p>
            ) : managedListings.length ? (
              <div className="profile-managed-list">
                {managedListings.map((listing) => (
                  <article
                    className="profile-managed-item"
                    key={`${listing.resource}-${listing.id}`}
                  >
                    {listing.images?.[0] ? (
                      <img src={listing.images[0]} alt="" />
                    ) : (
                      <div className="profile-managed-placeholder">
                        <ShoppingBag size={20} />
                      </div>
                    )}
                    <div className="profile-managed-info">
                      <strong>{listing.title}</strong>
                      <span>{listing.resourceLabel} · {listing.category}</span>
                    </div>
                    <button
                      type="button"
                      className="profile-delete-listing"
                      aria-label={`Supprimer ${listing.title}`}
                      disabled={Boolean(deletingListingId)}
                      onClick={() => handleDeleteListing(listing)}
                    >
                      {deletingListingId === listing.id ? "Suppression..." : <Trash2 size={17} />}
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="profile-listings-empty">Tu n’as pas encore de publication à gérer.</p>
            )}
          </section>
        </section>

        <div className="profile-bottom">
          <div>
            <h3>Continue à développer ton potentiel !</h3>
            <p>Découvre les talents, les produits et les opportunités de ta communauté.</p>
          </div>
          <Link to="/" className="profile-discover">
            Explorer CAMPUS+ <ArrowUpRight size={17} />
          </Link>
        </div>

        <footer className="profile-footer">
          <span>© {new Date().getFullYear()} CAMPUS+</span>
          <Link to="/dashboard">Retour à mon espace</Link>
          <Link to="/">Retour à l'accueil</Link>
        </footer>
      </div>
    </section>
  );
}
