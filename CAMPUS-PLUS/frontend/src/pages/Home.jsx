import { ArrowRight, ShoppingBag, Sparkles, BriefcaseBusiness, ShieldCheck, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import ModuleCard from "../components/ModuleCard.jsx";

const modules = [
  {
    eyebrow: "ACHETER & VENDRE",
    title: "CAMPUS MARKET",
    description: "Découvre des produits proposés par la communauté : livres, vêtements, téléphones, accessoires et bien plus.",
    to: "/market", icon: ShoppingBag, tone: "purple"
  },
  {
    eyebrow: "VALORISER SES TALENTS",
    title: "CAMPUS SKILLS",
    description: "Trouve un prestataire ou fais connaître tes compétences en graphisme, informatique, photo, rédaction et cours.",
    to: "/skills", icon: Sparkles, tone: "orange"
  },
  {
    eyebrow: "CONSTRUIRE SON AVENIR",
    title: "CAMPUS OPPORTUNITIES",
    description: "Explore les stages, emplois, collaborations et projets entrepreneuriaux.",
    to: "/opportunities", icon: BriefcaseBusiness, tone: "green"
  }
];

const benefits = [
  { icon: Users, title: "Une communauté ouverte", text: "Étudiants, anciens étudiants, particuliers et partenaires." },
  { icon: ShieldCheck, title: "Des échanges plus fiables", text: "Des profils, des signalements et une modération dédiée." },
  { icon: Zap, title: "Des opportunités à portée de main", text: "Produits, compétences et perspectives réunis." }
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="pill"><span className="pill-dot" /> L'écosystème de l'économie étudiante</span>
            <h1>Le campus a du <span>potentiel.</span><br />Fais-le grandir.</h1>
            <p className="hero-text">Achète, vends, partage tes compétences et découvre de nouvelles opportunités au sein d'une communauté qui avance ensemble.</p>
            <div className="hero-actions">
              <Link to="/market" className="button">Découvrir CAMPUS+ <ArrowRight size={18} /></Link>
              <Link to="/inscription" className="text-link">Rejoindre la communauté</Link>
            </div>
            <div className="hero-note"><ShieldCheck size={17} /> Une plateforme pensée pour des échanges responsables.</div>
          </div>
          <div className="hero-art" aria-label="Illustration abstraite de la communauté CAMPUS+">
            <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
            <div className="art-center"><span>C+</span><small>CONNECT · TRADE · GROW</small></div>
            <div className="home-art-rotating-cards">
              <div className="float-card float-top"><ShoppingBag size={19}/><span>Market</span></div>
              <div className="float-card float-right"><Sparkles size={19}/><span>Skills</span></div>
              <div className="float-card float-bottom"><BriefcaseBusiness size={19}/><span>Opportunities</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div><span className="eyebrow">UN SEUL ESPACE, TROIS POSSIBILITÉS</span><h2>Tout commence ici.</h2></div>
          <p>Les outils pour faire circuler les idées, les produits et les talents.</p>
        </div>
        <div className="module-grid">
          {modules.map((item) => <ModuleCard key={item.title} {...item} />)}
        </div>
      </section>

      <section className="why-section">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">L'ESPRIT CAMPUS+</span><h2>Plus qu'une plateforme.</h2></div>
            <p>Un espace commun pour créer des connexions utiles et développer son autonomie.</p>
          </div>
          <div className="benefit-grid">
            {benefits.map(({ icon: Icon, title, text }) => (
              <article className="benefit" key={title}><div className="benefit-icon"><Icon /></div><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
        </div>
      </section>
      <section className="cta-section container">
        <div><span className="eyebrow">TA PROCHAINE OPPORTUNITÉ COMMENCE ICI</span><h2>Prêt à faire partie du mouvement ?</h2><p>Rejoins CAMPUS+ et donne de la visibilité à tes idées, tes produits et tes compétences.</p></div>
        <Link to="/inscription" className="button button-light">Créer mon compte <ArrowRight size={18}/></Link>
      </section>
    </>
  );
}
