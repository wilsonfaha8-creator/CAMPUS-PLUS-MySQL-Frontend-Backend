import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import useAdminAccess from "../hooks/useAdminAccess.js";
import { getAdminStats, getAdminItems, deleteAdminItem } from "../services/admin.js";
import "./Admin.css";

const sections = [
  { key: "users", label: "Utilisateurs", icon: "👥" },
  { key: "products", label: "Articles Market", icon: "🛍️" },
  { key: "services", label: "Formations Skills", icon: "🎓" },
  { key: "opportunities", label: "Opportunités", icon: "💼" }
];

const statusLabels = {
  MEMBER: "Membre",
  MODERATOR: "Modérateur",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super admin",
  DRAFT: "Brouillon",
  ACTIVE: "Actif",
  SOLD: "Vendu",
  ARCHIVED: "Archivé",
  REJECTED: "Rejeté",
  PUBLISHED: "Publié",
  CLOSED: "Clôturé"
};

function growth(recent, previous) {
  if (!previous) return recent > 0 ? { text: "Nouveau", tone: "up" } : { text: "Stable", tone: "flat" };
  const pct = Math.round(((recent - previous) / previous) * 100);
  if (pct === 0) return { text: "Stable", tone: "flat" };
  return { text: `${pct > 0 ? "+" : ""}${pct} %`, tone: pct > 0 ? "up" : "down" };
}

export default function Admin() {
  const { isAdmin, checking } = useAdminAccess();
  const [days, setDays] = useState(7);
  const [stats, setStats] = useState(null);
  const [section, setSection] = useState("users");
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [denied, setDenied] = useState(false);

  const handleError = useCallback((err) => {
    if (err.status === 401 || err.status === 403) setDenied(true);
    else setError(err.message);
  }, []);

  const loadStats = useCallback(async () => {
    try {
      setStats(await getAdminStats(days));
    } catch (err) {
      handleError(err);
    }
  }, [days, handleError]);

  useEffect(() => {
    if (isAdmin) loadStats();
  }, [isAdmin, loadStats]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    const timer = setTimeout(async () => {
      try {
        const data = await getAdminItems(section, search);
        if (!cancelled) setItems(data);
      } catch (err) {
        if (!cancelled) handleError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isAdmin, section, search, handleError]);

  async function confirmDelete(item) {
    try {
      await deleteAdminItem(section, item.id);
      setItems((list) => list.filter((x) => x.id !== item.id));
      setNotice(`Supprimé : ${item.title}`);
      setPendingId(null);
      loadStats();
    } catch (err) {
      setPendingId(null);
      handleError(err);
    }
  }

  function changeSection(key) {
    setSection(key);
    setSearch("");
    setPendingId(null);
    setNotice("");
  }

  if (checking) {
    return (
      <div className="admin-dashboard">
        <div className="admin-container">
          <p className="admin-empty">Vérification…</p>
        </div>
      </div>
    );
  }

  if (!isAdmin || denied) {
    return <Navigate to={localStorage.getItem("campus_token") ? "/" : "/connexion"} replace />;
  }

  const maxSignup = stats ? Math.max(1, ...stats.signups.map((s) => s.count)) : 1;

  return (
    <div className="admin-dashboard">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <h1>Administration CAMPUS+</h1>
            <p>Bienvenue dans votre espace de gestion.</p>
          </div>
          <span>🛡️ Administrateur</span>
        </header>

        <div className="admin-toolbar">
          <span>Période</span>
          <div className="admin-period">
            {[7, 30].map((d) => (
              <button key={d} className={days === d ? "active" : ""} onClick={() => setDays(d)}>
                {d} jours
              </button>
            ))}
          </div>
        </div>

        <section className="admin-stats">
          {sections.map((s) => {
            const g = stats ? growth(stats.recent[s.key], stats.previous[s.key]) : null;
            return (
              <article className="admin-card" key={s.key}>
                <span>{s.icon}</span>
                <h3>{s.label}</h3>
                <strong>{stats ? stats.totals[s.key] : "…"}</strong>
                {stats && (
                  <small className={`admin-growth ${g.tone}`}>
                    {g.text} · {stats.recent[s.key]} nouveau{stats.recent[s.key] > 1 ? "x" : ""} sur {days} j
                  </small>
                )}
              </article>
            );
          })}
        </section>
        <section className="admin-chart">
          <h2>Nouvelles inscriptions</h2>
          <div className="admin-bars">
            {stats?.signups.map((s) => (
              <div
                key={s.date}
                className="admin-bar"
                style={{ height: `${Math.max(4, (s.count / maxSignup) * 100)}%` }}
                title={`${new Date(s.date).toLocaleDateString("fr-FR")} : ${s.count}`}
              />
            ))}
          </div>
        </section>

        <section className="admin-management">
          <h2>Gestion de la plateforme</h2>

          <div className="admin-tabs">
            {sections.map((s) => (
              <button
                key={s.key}
                className={section === s.key ? "admin-tab active" : "admin-tab"}
                onClick={() => changeSection(s.key)}
              >
                {s.icon} {s.label}
              </button>
            ))}
          </div>

          <input
            className="admin-search"
            type="search"
            placeholder="Rechercher"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPendingId(null);
            }}
          />

          {error && <p className="admin-error">{error}</p>}
          {notice && <p className="admin-notice">{notice}</p>}

          <div className="admin-list">
            {loading && <p className="admin-empty">Chargement…</p>}
            {!loading && items.length === 0 && <p className="admin-empty">Aucun élément.</p>}
            {!loading &&
              items.map((item) => (
                <div className="admin-row" key={item.id}>
                  <div className="admin-row-main">
                    <strong>{item.title}</strong>
                    <span>
                      {item.subtitle} · {new Date(item.createdAt).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                  <span className="admin-badge">{statusLabels[item.status] || item.status}</span>
                  {pendingId === item.id ? (
                    <div className="admin-confirm">
                      <button className="danger" onClick={() => confirmDelete(item)}>Confirmer</button>
                      <button onClick={() => setPendingId(null)}>Annuler</button>
                    </div>
                  ) : (
                    <button className="admin-delete" onClick={() => setPendingId(item.id)}>
                      Supprimer
                    </button>
                  )}
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
