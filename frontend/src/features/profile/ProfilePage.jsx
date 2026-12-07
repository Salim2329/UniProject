import { useState } from "react";
import { Alert, Avatar, Badge, Button, Card, CardHeader, PageHeader, TextField, useToast } from "../../components/ui/index.js";
import { formatDate } from "../../lib/format.js";
import { ROLES } from "../../lib/labels.js";
import { authApi } from "../auth/authApi.js";
import { useAuth } from "../auth/authContext.js";
import { emailError, passwordError } from "../auth/validation.js";

function ProfileForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ nom: user.nom, email: user.email });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = { nom: form.nom.trim() ? "" : "Le nom est obligatoire.", email: emailError(form.email) };
    setErrors(found);
    setServerError("");
    if (found.nom || found.email) return;

    setPending(true);
    try {
      const { user: updated } = await authApi.updateProfile({ nom: form.nom.trim(), email: form.email.trim() });
      setUser(updated);
      toast.success("Profil mis à jour.");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setPending(false);
    }
  };

  const unchanged = form.nom.trim() === user.nom && form.email.trim().toLowerCase() === user.email;

  return (
    <Card>
      <CardHeader title="Informations personnelles" description="Votre nom est visible par les membres de vos projets." />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 px-5 py-4">
        {serverError && <Alert tone="danger">{serverError}</Alert>}
        <TextField label="Nom complet" autoComplete="name" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} error={errors.nom} />
        <TextField label="E-mail" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <div className="flex justify-end">
          <Button type="submit" loading={pending} disabled={unchanged}>
            Enregistrer
          </Button>
        </div>
      </form>
    </Card>
  );
}

const EMPTY_PASSWORDS = { currentPassword: "", newPassword: "", confirm: "" };

function PasswordForm() {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY_PASSWORDS);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = {
      currentPassword: form.currentPassword ? "" : "Saisissez votre mot de passe actuel.",
      newPassword: passwordError(form.newPassword),
      confirm: form.confirm === form.newPassword ? "" : "Les mots de passe ne correspondent pas.",
    };
    setErrors(found);
    setServerError("");
    if (Object.values(found).some(Boolean)) return;

    setPending(true);
    try {
      await authApi.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm(EMPTY_PASSWORDS);
      toast.success("Mot de passe modifié.");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Mot de passe" description="Au moins 8 caractères." />
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 px-5 py-4">
        {serverError && <Alert tone="danger">{serverError}</Alert>}
        <TextField label="Mot de passe actuel" type="password" autoComplete="current-password" value={form.currentPassword} onChange={update("currentPassword")} error={errors.currentPassword} />
        <TextField label="Nouveau mot de passe" type="password" autoComplete="new-password" value={form.newPassword} onChange={update("newPassword")} error={errors.newPassword} />
        <TextField label="Confirmer le nouveau mot de passe" type="password" autoComplete="new-password" value={form.confirm} onChange={update("confirm")} error={errors.confirm} />
        <div className="flex justify-end">
          <Button type="submit" loading={pending}>
            Changer le mot de passe
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageHeader title="Mon compte" />
      <Card className="mb-6 flex items-center gap-4 p-5">
        <Avatar name={user.nom} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold">{user.nom}</p>
          <p className="truncate text-sm text-fg-muted">{user.email}</p>
          <p className="mt-1.5 flex items-center gap-2 text-xs text-fg-subtle">
            <Badge tone={ROLES[user.role].tone}>{ROLES[user.role].label}</Badge>
            Inscrit le {formatDate(user.createdAt)}
          </p>
        </div>
      </Card>
      <div className="flex flex-col gap-6">
        <ProfileForm />
        <PasswordForm />
      </div>
    </div>
  );
}
