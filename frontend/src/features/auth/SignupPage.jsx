import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Alert, Button, TextField } from "../../components/ui/index.js";
import { homePathFor, useAuth } from "./authContext.js";
import AuthShell, { AuthLink } from "./AuthShell.jsx";
import { PASSWORD_MIN, validateSignup } from "./validation.js";

export default function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to={homePathFor(user)} replace />;

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateSignup(form);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length) return;

    setPending(true);
    try {
      await signup({ nom: form.nom.trim(), email: form.email.trim(), password: form.password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(err.message);
      setPending(false);
    }
  };

  return (
    <AuthShell
      title="Créer un compte"
      description="Rejoignez les projets de votre promotion."
      footer={
        <>
          Déjà inscrit ? <AuthLink to="/login">Se connecter</AuthLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {serverError && <Alert tone="danger">{serverError}</Alert>}
        <TextField
          label="Nom complet"
          autoComplete="name"
          value={form.nom}
          onChange={update("nom")}
          error={errors.nom}
          autoFocus
        />
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={update("email")}
          error={errors.email}
        />
        <TextField
          label="Mot de passe"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={update("password")}
          error={errors.password}
          hint={`Au moins ${PASSWORD_MIN} caractères.`}
        />
        <TextField
          label="Confirmer le mot de passe"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update("confirm")}
          error={errors.confirm}
        />
        <Button type="submit" size="lg" loading={pending} className="mt-1 w-full">
          Créer mon compte
        </Button>
      </form>
    </AuthShell>
  );
}
