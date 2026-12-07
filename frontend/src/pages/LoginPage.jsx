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
import { validateLogin } from "../validation.js";

export default function LoginPage() {
  const { user, checking, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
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

    const newErrors = validateLogin(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    setServerError("");
    try {
      const loggedUser = await login(form.email.trim(), form.password);
      navigate(getHomePath(loggedUser), { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={pageClass}>
      <div className={cardClass}>
        <h1 className={titleClass}>Connexion</h1>

        <form onSubmit={handleSubmit} noValidate>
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
            autoComplete="current-password"
          />

          {serverError !== "" && <p className={serverErrorClass}>{serverError}</p>}

          <button type="submit" disabled={loading} className={submitClass}>
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <p className="mt-4 text-sm">
          Pas encore de compte ?{" "}
          <Link to="/signup" className={linkClass}>
            S'inscrire
          </Link>
        </p>
      </div>
    </div>
  );
}