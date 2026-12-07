import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Button, TextField } from "../../components/ui/index.js";
import { homePathFor, useAuth } from "./authContext.js";
import AuthShell, { AuthLink } from "./AuthShell.jsx";
import { validateLogin } from "./validation.js";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to={homePathFor(user)} replace />;

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateLogin(form);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length) return;

    setPending(true);
    try {
      const current = await login(form.email.trim(), form.password);
      navigate(location.state?.from ?? homePathFor(current), { replace: true });
    } catch (err) {
      setServerError(err.message);
      setPending(false);
    }
  };

  return (
    <AuthShell
      title="Connexion"
      description="Accédez à vos projets et à vos tâches."
      footer={
        <>
          Pas encore de compte ? <AuthLink to="/signup">Créer un compte</AuthLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {serverError && <Alert tone="danger">{serverError}</Alert>}
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={update("email")}
          error={errors.email}
          autoFocus
        />
        <TextField
          label="Mot de passe"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={update("password")}
          error={errors.password}
        />
        <Button type="submit" size="lg" loading={pending} className="mt-1 w-full">
          Se connecter
        </Button>
      </form>
    </AuthShell>
  );
}
