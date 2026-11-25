
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  ShoppingBag,
  Sparkles,
  BriefcaseBusiness,
  UserRound,
  Settings,
  LogOut,
  ArrowUpRight,
  LoaderCircle
} from "lucide-react";

import { getCurrentUser, signOut } from "../../services/auth.js";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((data) => {
        if (active) setUser(data);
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

  function handleLogout() {
    signOut();
    navigate("/connexion", { replace: true });
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <LoaderCircle className="dashboard-spinner" />
        Chargement de ton espace...
      </div>
    );
  }

  if (!user) return null;

  const firstName = user.fullName?.trim().split(" ")[0] || "Étudiant";

  const sections = [
    {
      title: "Mon profil",
      description: "Gère tes informations personnelles.",
      icon: UserRound,
      link: "/dashboard/profile",
      color: "blue"
    },
    {
      title: "Mes produits",
      description: "Retrouve tes annonces sur le Market.",
      icon: ShoppingBag,
      link: "/market",
      color: "orange"
    },
    {
      title: "Mes compétences",
      description: "Présente tes services et tes talents.",
      icon: Sparkles,
      link: "/skills",
      color: "purple"
    },
    {
      title: "Mes opportunités",
      description: "Consulte les opportunités du campus.",
      icon: BriefcaseBusiness,
      link: "/opportunities",
      color: "green"
    }
  ];

  return (
    <section className="student-dashboard">
      <div className="dashboard-container">

        <header className="dashboard-top">
          <Link to="/" className="dashboard-brand">
            <span className="dashboard-logo">
              <GraduationCap size={25} />
            </span>
            <span>CAMPUS<span>+</span></span>
          </Link>

          <button className="dashboard-logout" onClick={handleLogout}>
            <LogOut size={17} />
            <span>Déconnexion</span>
          </button>
        </header>

        <div className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              TON ESPACE PERSONNEL
            </span>
            <h1>
              Salut, {firstName} <span>👋</span>
            </h1>
            <p>
              Bienvenue dans ton espace étudiant CAMPUS+.
              Fais évoluer tes talents et saisis de nouvelles opportunités.
            </p>
          </div>

          <div className="dashboard-avatar">
            {user.fullName?.charAt(0).toUpperCase()}
          </div>
        </div>

        <div className="dashboard-account">
          <div>
            <span className="dashboard-label">MON COMPTE</span>
            <h2>{user.fullName}</h2>
            <p>{user.email || user.phone}</p>
          </div>
          <span className="dashboard-role">MEMBRE CAMPUS+</span>
        </div>

        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">MON UNIVERS</span>
            <h2>Gère ton activité</h2>
          </div>
        </div>

        <div className="dashboard-grid">
          {sections.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to={item.link}
                className="dashboard-card"
                key={item.title}
              >
                <div className={`dashboard-card-icon ${item.color}`}>
                  <Icon size={23} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <span className="dashboard-card-link">
                  Accéder <ArrowUpRight size={16} />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="dashboard-bottom">
          <div>
            <h3>Prêt à développer ton potentiel ?</h3>
            <p>
              Découvre les produits, les talents et les opportunités
              de ta communauté étudiante.
            </p>
          </div>

          <Link to="/" className="dashboard-discover">
            Explorer CAMPUS+
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} CAMPUS+</span>
          <Link to="/">Retour à l'accueil</Link>
          <Link to="/dashboard">
            <Settings size={14} /> Mon espace
          </Link>
        </footer>

      </div>
    </section>
  );
}

