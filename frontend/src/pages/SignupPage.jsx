import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import FormField from "../components/FormField.jsx";
import Loading from "../components/Loading.jsx";
import { getHomePath } from "../context/AuthContext.jsx";
import useAuth from "../hooks/useAuth.js";
import {
  cardClass,
  linkClass,
  pageClass,
  serverErrorClass,
  submitClass,
  titleClass,
} from "../styles.js";
import { validateSignup } from "../validation.js";

export default function SignupPage() {
  const { user, checking, signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ nom: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  if (checking) return <Loading />;
  if (user) return <Navigate to={getHomePath(user)} replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateSignup(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    setServerError("");
    try {
      // "confirm" reste côté client : il n'est jamais envoyé au serveur
      const createdUser = await signup(form.nom.trim(), form.email.trim(), form.password);
      navigate(getHomePath(createdUser), { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={pageClass}>
      <div className={cardClass}>
        <h1 className={titleClass}>Inscription</h1>

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            label="Nom"
            name="nom"
            value={form.nom}
            onChange={handleChange}
            error={errors.nom ?? ""}
            autoComplete="name"
          />
          <FormField
            label="E-mail"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email ?? ""}
            autoComplete="email"
          />
          <FormField
            label="Mot de passe"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password ?? ""}
            autoComplete="new-password"
          />
          <FormField
            label="Confirmer le mot de passe"
            name="confirm"
            type="password"
            value={form.confirm}
            onChange={handleChange}
            error={errors.confirm ?? ""}
            autoComplete="new-password"
          />

          {serverError !== "" && <p className={serverErrorClass}>{serverError}</p>}

          <button type="submit" disabled={loading} className={submitClass}>
            {loading ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <p className="mt-4 text-sm">
          Déjà un compte ?{" "}
          <Link to="/login" className={linkClass}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}