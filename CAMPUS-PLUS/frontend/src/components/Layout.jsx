import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";

import {
  Home,
  ShoppingBag,
  Sparkles,
  BriefcaseBusiness,
  Menu,
  X,
  ArrowUpRight,
  GraduationCap,
  ShieldCheck
} from "lucide-react";

import useAdminAccess from "../hooks/useAdminAccess.js";
import { getCurrentUser } from "../services/auth.js";
import "./BottomNav.css";

const navItems = [
  { to: "/", label: "Accueil", icon: Home, end: true },
  { to: "/market", label: "Market", icon: ShoppingBag },
  { to: "/skills", label: "Skills", icon: Sparkles },
  { to: "/opportunities", label: "Opportunités", icon: BriefcaseBusiness },
  { to: "/admin", label: "Administration", icon: ShieldCheck }
];

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingAccount, setCheckingAccount] = useState(true);
  const location = useLocation();
  const { isAdmin } = useAdminAccess();

  const closeMenu = () => setMenuOpen(false);
  const accountPath =
    currentUser?.role === "ADMIN" || currentUser?.role === "SUPER_ADMIN"
      ? "/admin"
      : "/dashboard";

  useEffect(() => {
    let active = true;
    setCheckingAccount(true);

    getCurrentUser()
      .then((user) => {
        if (active) setCurrentUser(user);
      })
      .catch((error) => {
        console.error("Impossible de vérifier la session utilisateur.", error);
        if (active) setCurrentUser(null);
      })
      .finally(() => {
        if (active) setCheckingAccount(false);
      });

    return () => {
      active = false;
    };
  }, [location.pathname]);

  return (
    <>
      <div className="announcement">
        <span className="announcement-dot" />
        Le campus devient un terrain d'opportunités
        <span className="announcement-divider">·</span>
        <span>Bienvenue sur CAMPUS+</span>
      </div>

      <header className="site-header">
        <div className="container nav-wrap">

          <Link to="/" className="brand" onClick={closeMenu}>
            <span className="brand-mark">
              <GraduationCap size={22} strokeWidth={2.5} />
            </span>
            <span className="brand-word">
              CAMPUS<span className="brand-plus">+</span>
              <small>CONNECT · TRADE · GROW</small>
            </span>
          </Link>

          <div className="header-actions">
            {!checkingAccount && (currentUser ? (
              <Link to={accountPath} className="button button-small">
                Mon compte
                <ArrowUpRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/connexion" className="login-link">
                  Connexion
                </Link>

                <Link to="/inscription" className="button button-small">
                  Rejoindre CAMPUS+
                  <ArrowUpRight size={15} />
                </Link>
              </>
            ))}
          </div>

          <button
            className="mobile-menu"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(v => !v)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {menuOpen && (
          <nav className="mobile-nav" aria-label="Compte">
            {!checkingAccount && (currentUser ? (
              <Link to={accountPath} onClick={closeMenu}>
                Mon compte
              </Link>
            ) : (
              <>
                <Link to="/connexion" onClick={closeMenu}>
                  Connexion
                </Link>

                <Link
                  to="/inscription"
                  className="button"
                  onClick={closeMenu}
                >
                  Créer un compte
                </Link>
              </>
            ))}
          </nav>
        )}
      </header>

      <main key={location.pathname}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container footer-top">
          <div>
            <Link to="/" className="brand footer-brand">
              <span className="brand-mark">
                <GraduationCap size={19} />
              </span>
              <span className="brand-word">
                CAMPUS<span className="brand-plus">+</span>
                <small>CONNECT · TRADE · GROW</small>
              </span>
            </Link>

            <p>
              Les talents, les produits et les opportunités réunis
              au même endroit.
            </p>
          </div>

          <div className="footer-links">
            <Link to="/market">Market</Link>
            <Link to="/skills">Skills</Link>
            <Link to="/opportunities">Opportunités</Link>
            <Link to="/inscription">Créer un compte</Link>
            {isAdmin && <Link to="/admin">Administration</Link>}
          </div>
        </div>

        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} <span><strong>CAMPUS+. Tous droits réservés. Wilson Tech Store</strong></span>
          </span>
          <span><strong>Une initiative pensée à ESSENC de  Douala,Cameroun</strong></span>
        </div>
      </footer>

      <nav className="bottom-nav" aria-label="Navigation principale">
        {navItems.filter((item) => item.to !== "/admin" || isAdmin).map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className={({ isActive }) =>
              isActive ? "bottom-nav__item is-active" : "bottom-nav__item"
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
