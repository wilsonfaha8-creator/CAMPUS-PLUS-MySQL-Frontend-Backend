
import { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Plus,
  Sparkles,
  ImagePlus,
  Trash2,
  X,
  UploadCloud,
  Heart,
  Eye
} from "lucide-react";
import { Link } from "react-router-dom";
import "./ListingPage.css";

export default function ListingPage({
  eyebrow,
  title,
  description,
  items = [],
  categories = [],
  actionLabel,
  accent = "blue",
  note,
  allowPhotoUpload = false,
  formTitle = "Publier un article",
  formDescription = "Présente ton produit avec de belles photos.",
  nameFieldLabel = "Nom de l'article",
  namePlaceholder = "Ex : Ordinateur HP",
  photoLabel = "Photos de l'article"
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tout");
  const [showForm, setShowForm] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [message, setMessage] = useState("");
  const [favorites, setFavorites] = useState([]);

  const [newItem, setNewItem] = useState({
    title: "",
    category: categories[0] || "",
    location: "",
    price: ""
  });

  const [listings, setListings] = useState(items);

  const filtered = useMemo(() => {
    return listings.filter(item => {
      const matchesCategory =
        category === "Tout" || item.category === category;

      const matchesSearch =
        `${item.title} ${item.category} ${item.location}`
          .toLowerCase()
          .includes(query.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [listings, category, query]);

  const handlePhotoChange = event => {
    const selectedFiles = Array.from(event.target.files || []);
    setMessage("");

    if (photos.length + selectedFiles.length > 5) {
      setMessage("Tu peux ajouter 5 photos maximum.");
      event.target.value = "";
      return;
    }

    selectedFiles.forEach(file => {
      if (!file.type.startsWith("image/")) {
        setMessage("Seuls les fichiers image sont acceptés.");
        return;
      }

      if (file.size > 50 * 1024 * 1024) {
        setMessage("Chaque photo doit faire moins de 50 Mo.");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        setPhotos(previous => [
          ...previous,
          {
            name: file.name,
            preview: reader.result
          }
        ]);
      };

      reader.onerror = () => {
        setMessage("Impossible de lire cette image.");
      };

      reader.readAsDataURL(file);
    });

    event.target.value = "";
  };

  const removePhoto = index => {
    setPhotos(previous => previous.filter((_, i) => i !== index));
  };

  const handlePublish = event => {
    event.preventDefault();
    setMessage("");

    if (
      !newItem.title.trim() ||
      !newItem.location.trim() ||
      !newItem.price.trim()
    ) {
      setMessage("Remplis le titre, le lieu et le prix.");
      return;
    }

    if (photos.length === 0) {
      setMessage("Ajoute au moins une photo avant de publier.");
      return;
    }

    const publishedItem = {
      id: `local-${Date.now()}`,
      title: newItem.title.trim(),
      category: newItem.category,
      location: newItem.location.trim(),
      price: newItem.price.trim(),
      images: photos.map(photo => photo.preview),
      initials: newItem.title.trim().slice(0, 2).toUpperCase(),
      tag: "Nouvelle annonce",
      tone: "blue"
    };

    setListings(previous => [publishedItem, ...previous]);

    setNewItem({
      title: "",
      category: categories[0] || "",
      location: "",
      price: ""
    });

    setPhotos([]);
    setShowForm(false);
    setMessage("Ta publication a été ajoutée à la liste !");
  };

  const toggleFavorite = id => {
    setFavorites(previous =>
      previous.includes(id)
        ? previous.filter(itemId => itemId !== id)
        : [...previous, id]
    );
  };

  return (
    <div className={`listing-page accent-${accent}`}>

      {/* BANNIÈRE PRINCIPALE */}

      <section className="listing-hero">
        <div className="container listing-hero-inner">
          <div className="listing-hero-text">
            <span className="eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>

            <div className="listing-meta">
              <span>
                <span className="live-dot" />
                Une communauté qui avance
              </span>
              <span>·</span>
              <span>Douala, Cameroun</span>
            </div>
          </div>

          <div className="listing-hero-art">
            <div className="hero-art-ring" />
            <div className="hero-art-symbol">
              <Sparkles size={43} />
            </div>
            <span className="art-chip chip-a">CAMPUS+</span>
            <span className="art-chip chip-b">Découvrir</span>
          </div>
        </div>
      </section>

      {/* CONTENU DE LA MARKETPLACE */}

      <section className="container listing-content">

        {/* BARRE DE RECHERCHE ET FILTRES */}

        <div className="listing-toolbar">

          <div className="search-box">
            <Search size={19} />
            <input
              aria-label="Rechercher un produit"
              placeholder="Rechercher un produit..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>

          <div className="filter-label">
            <SlidersHorizontal size={16} />
            Catégories
          </div>

          <div className="category-pills">
            {["Tout", ...categories].map(item => (
              <button
                type="button"
                key={item}
                className={
                  category === item
                    ? "filter-pill selected"
                    : "filter-pill"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {allowPhotoUpload ? (
            <button
              type="button"
              className="button publish-button"
              onClick={() => {
                setShowForm(value => !value);
                setMessage("");
              }}
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? "Fermer" : actionLabel}
            </button>
          ) : (
            <Link to="/connexion" className="button publish-button">
              <Plus size={17} />
              {actionLabel}
            </Link>
          )}
        </div>

        {message && (
          <div className="upload-message" role="status">
            {message}
          </div>
        )}

        {/* FORMULAIRE DE PUBLICATION */}

        {allowPhotoUpload && showForm && (
          <section className="publish-form">
            <div className="publish-form-heading">
              <div>
                <span className="eyebrow">NOUVELLE PUBLICATION</span>
                <h2>{formTitle}</h2>
                <p>{formDescription}</p>
              </div>

              <span className="publish-form-icon">
                <ImagePlus size={25} />
              </span>
            </div>

            <form onSubmit={handlePublish}>
              <div className="publish-fields">

                <label>
                  {nameFieldLabel} *
                  <input
                    type="text"
                    placeholder={namePlaceholder}
                    value={newItem.title}
                    onChange={e =>
                      setNewItem({
                        ...newItem,
                        title: e.target.value
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Catégorie *
                  <select
                    value={newItem.category}
                    onChange={e =>
                      setNewItem({
                        ...newItem,
                        category: e.target.value
                      })
                    }
                  >
                    {categories.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Localisation *
                  <input
                    type="text"
                    placeholder="Ex : Douala, Cameroun"
                    value={newItem.location}
                    onChange={e =>
                      setNewItem({
                        ...newItem,
                        location: e.target.value
                      })
                    }
                    required
                  />
                </label>

                <label>
                  Prix *
                  <input
                    type="text"
                    placeholder="Ex : 75 000 FCFA"
                    value={newItem.price}
                    onChange={e =>
                      setNewItem({
                        ...newItem,
                        price: e.target.value
                      })
                    }
                    required
                  />
                </label>

              </div>

              <div className="photo-upload-section">
                <label className="photo-upload-label">
                  {photoLabel} *
                  <span>Jusqu'à 5 images, 50 Mo maximum par image.</span>
                </label>

                <label className="photo-dropzone">
                  <UploadCloud size={30} />
                  <strong>Ajouter des photos</strong>
                  <span>
                    Choisir depuis ton téléphone ou ordinateur
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoChange}
                  />
                </label>

                {photos.length > 0 && (
                  <div className="photo-preview-grid">
                    {photos.map((photo, index) => (
                      <div
                        className="photo-preview"
                        key={`${photo.name}-${index}`}
                      >
                        <img
                          src={photo.preview}
                          alt={`Article ${index + 1}`}
                        />

                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          aria-label="Supprimer cette photo"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button type="submit" className="button publish-submit">
                <Plus size={18} />
                Publier mon article
              </button>
            </form>
          </section>
        )}

        {note && (
          <div className="demo-note">
            <Sparkles size={16} />
            <span>{note}</span>
          </div>
        )}

        {/* TITRE DES PRODUITS */}

        <div className="results-heading">
          <div>
            <span className="eyebrow">SÉLECTION CAMPUS+</span>
            <h2>À découvrir</h2>
          </div>

          <span>
            {filtered.length} résultat{filtered.length > 1 ? "s" : ""}
          </span>
        </div>

        {/* CARTES E-COMMERCE */}

        {filtered.length > 0 ? (
          <div className="listing-grid">
            {filtered.map(item => (
              <article className="listing-card" key={item.id}>

                <div className="listing-visual">
                  {item.images?.length > 0 ? (
                    <img
                      className="listing-product-image"
                      src={item.images[0]}
                      alt={item.title}
                    />
                  ) : (
                    <div className="listing-image-placeholder">
                      <ImagePlus size={42} />
                      <span>{item.initials || "C+"}</span>
                    </div>
                  )}

                  {item.tag && (
                    <span className="listing-tag">
                      {item.tag}
                    </span>
                  )}

                  <button
                    type="button"
                    className={`save-button ${
                      favorites.includes(item.id) ? "saved" : ""
                    }`}
                    aria-label="Ajouter aux favoris"
                    onClick={() => toggleFavorite(item.id)}
                  >
                    <Heart
                      size={21}
                      fill={
                        favorites.includes(item.id)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>

                  {item.images?.length > 1 && (
                    <span className="listing-image-count">
                      <ImagePlus size={13} />
                      {item.images.length} photos
                    </span>
                  )}
                </div>

                <div className="listing-card-body">

                  <span className="listing-category">
                    {item.category}
                  </span>

                  <h3>{item.title}</h3>

                  <strong className="listing-price">
                    {item.price}
                  </strong>

                  <div className="listing-location">
                    <MapPin size={15} />
                    <span>{item.location}</span>
                  </div>

                  <Link
                    to="/connexion"
                    className="listing-view-button"
                    aria-label={`Voir ${item.title}`}
                  >
                    <Eye size={18} />
                    Voir le produit
                    <span>→</span>
                  </Link>

                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={28} />
            <h3>Aucun produit trouvé</h3>
            <p>
              Essaie un autre mot-clé ou une autre catégorie.
            </p>

            <button
              type="button"
              className="text-button"
              onClick={() => {
                setQuery("");
                setCategory("Tout");
              }}
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}

      </section>
    </div>
  );
}
