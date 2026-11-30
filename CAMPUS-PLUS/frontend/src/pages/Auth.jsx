import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, GraduationCap, ShieldCheck } from "lucide-react";
import { signInWithEmail, signInWithPhone, signUpWithEmail, signUpWithPhone } from "../services/auth.js";

export default function Auth({ mode = "login" }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", whatsappNumber: "", facebookUsername: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [authMethod, setAuthMethod] = useState("email");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const update = e => setForm(current => ({ ...current, [e.target.name]: e.target.value }));
  
async function submit(e) {
  e.preventDefault();
  setBusy(true);
  setError("");
  setMessage("");

  try {
    let data;

    if (isSignup) {
      if (authMethod === "email") {
        data = await signUpWithEmail(form);
      } else {
        data = await signUpWithPhone(form);
      }
    } else if (authMethod === "email") {
      data = await signInWithEmail(form);
    } else {
      data = await signInWithPhone({
        phone: form.phone,
        password: form.password
      });
    }
    const role = data.user?.role;

    if (role === "ADMIN" || role === "SUPER_ADMIN") {
      navigate("/admin", { replace: true });
    } else if (role === "MEMBER") {
      navigate("/dashboard", { replace: true });
    } else if (role === "MODERATOR") {
      navigate("/", { replace: true });
    } else {
      setError("Rôle utilisateur non reconnu.");
    }

  } catch (err) {
    setError(err.message || "Une erreur est survenue. Réessaie.");
  } finally {
    setBusy(false);
  }
}
  return <section className="auth-page"><div className="auth-card"><div className="auth-brand"><span className="brand-mark"><GraduationCap size={23}/></span><span className="brand-word">CAMPUS<span className="brand-plus">+</span><small>CONNECT · TRADE · GROW</small></span></div><span className="eyebrow">{isSignup ? "REJOINDRE LA COMMUNAUTÉ" : "HEUREUX DE TE REVOIR"}</span><h1>{isSignup ? "Crée ton espace." : "Content de te revoir."}</h1><p className="auth-intro">{isSignup ? "Un compte pour découvrir, proposer et saisir de nouvelles opportunités." : "Connecte-toi pour retrouver ton espace CAMPUS+."}</p>
    <form onSubmit={submit} className="auth-form"><div className="auth-method" role="group" aria-label="Méthode de connexion"><button type="button" className={authMethod === "email" ? "selected" : ""} onClick={() => setAuthMethod("email")}>E-mail</button><button type="button" className={authMethod === "phone" ? "selected" : ""} onClick={() => setAuthMethod("phone")}>Téléphone</button></div>{isSignup && <label>Nom complet<input name="fullName" value={form.fullName} onChange={update} placeholder="Ex. Wilson Faha" required autoComplete="name"/></label>}<label>{authMethod === "email" ? "Adresse e-mail" : "Numéro de téléphone"}<input type={authMethod === "email" ? "email" : "tel"} name={authMethod === "email" ? "email" : "phone"} value={authMethod === "email" ? form.email : form.phone} onChange={update} placeholder={authMethod === "email" ? "nom@exemple.com" : "+237 6XX XXX XXX"} required autoComplete={authMethod === "email" ? "email" : "tel"}/></label>{isSignup && <><label>Numéro WhatsApp <span className="auth-field-note">Obligatoire · avec indicatif pays</span><input type="tel" name="whatsappNumber" value={form.whatsappNumber} onChange={update} placeholder="+237 6XX XXX XXX" required autoComplete="tel"/></label><label>Nom d’utilisateur Facebook <span className="auth-field-note">Facultatif · sans @</span><input type="text" name="facebookUsername" value={form.facebookUsername} onChange={update} placeholder="wilsontech" autoComplete="off"/></label></>}<label>Mot de passe<div className="password-wrap"><input type={showPassword ? "text" : "password"} name="password" value={form.password} onChange={update} placeholder="8 caractères minimum" minLength={8} required autoComplete={isSignup ? "new-password" : "current-password"}/><button type="button" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}<button className="button auth-submit" disabled={busy}>{busy ? "Patiente un instant…" : isSignup ? "Créer mon compte" : "Me connecter"}<ArrowRight size={17}/></button></form>
    <div className="auth-assurance"><ShieldCheck size={16}/> Tes informations sont protégées.</div><p className="auth-hint">{authMethod === "phone" ? "Utilise le numéro enregistré lors de ton inscription, avec son indicatif pays." : "Ton compte est géré par le serveur CAMPUS+. Garde ton mot de passe confidentiel."}</p><p className="auth-switch">{isSignup ? "Tu as déjà un compte ?" : "Tu n'as pas encore de compte ?"} <Link to={isSignup ? "/connexion" : "/inscription"}>{isSignup ? "Se connecter" : "Créer un compte"}</Link></p>
  </div><div className="auth-side"><div className="auth-side-orbit"/><div className="auth-side-content"><span className="eyebrow">L'ÉCOSYSTÈME ÉTUDIANT</span><h2>Les bonnes connexions changent tout.</h2><p>Un espace pour faire circuler les idées, les produits et les talents.</p><div className="auth-side-points"><span>01 <b>Découvrir</b></span><span>02 <b>Partager</b></span><span>03 <b>Évoluer</b></span></div></div></div></section>;
}
