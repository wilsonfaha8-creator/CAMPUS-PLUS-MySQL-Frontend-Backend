import { Link } from "react-router-dom";
export default function NotFound() {
  return <section className="placeholder-page container"><span className="eyebrow">ERREUR 404</span><h1>Cette page n'existe pas.</h1><Link to="/" className="button">Retour à l'accueil</Link></section>;
}
