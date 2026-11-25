import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export default function ModuleCard({ eyebrow, title, description, to, icon: Icon, tone }) {
  return (
    <Link to={to} className={`module-card ${tone}`}>
      <div className="module-icon"><Icon size={25} /></div>
      <span className="eyebrow">{eyebrow}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="module-action">Explorer <ArrowUpRight size={17} /></span>
    </Link>
  );
}
