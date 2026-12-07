import { useState } from "react";
import { Alert, Button, ButtonLink, SelectField, TextareaField, TextField } from "../../../components/ui/index.js";
import { toDateInput } from "../../../lib/format.js";
import { PROJECT_STATUTS, toOptions } from "../../../lib/labels.js";

const VISIBILITY_OPTIONS = [
  { value: "private", label: "Privé : visible par l'équipe uniquement" },
  { value: "public", label: "Public : visible par tous, ouvert aux demandes" },
];

const fromProject = (project) => ({
  titre: project?.titre ?? "",
  description: project?.description ?? "",
  categorie: project?.categorie ?? "",
  dateDebut: toDateInput(project?.dateDebut),
  deadline: toDateInput(project?.deadline),
  statut: project?.statut ?? "planifie",
  visibility: project?.visibility ?? "private",
});

const validate = (form) => {
  const errors = {};
  if (!form.titre.trim()) errors.titre = "Le titre est obligatoire.";
  if (!form.description.trim()) errors.description = "La description est obligatoire.";
  if (!form.categorie.trim()) errors.categorie = "La catégorie est obligatoire.";
  if (!form.dateDebut) errors.dateDebut = "La date de début est obligatoire.";
  if (!form.deadline) errors.deadline = "La date limite est obligatoire.";
  else if (form.dateDebut && form.deadline < form.dateDebut) {
    errors.deadline = "La date limite ne peut pas précéder la date de début.";
  }
  return errors;
};

export default function ProjectForm({ project, submitLabel, cancelTo, onSubmit }) {
  const [form, setForm] = useState(() => fromProject(project));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length) return;

    setPending(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setServerError(err.message);
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {serverError && <Alert tone="danger">{serverError}</Alert>}

      <TextField label="Titre" required maxLength={120} value={form.titre} onChange={update("titre")} error={errors.titre} />
      <TextareaField
        label="Description"
        required
        rows={5}
        maxLength={2000}
        value={form.description}
        onChange={update("description")}
        error={errors.description}
        hint="Objectifs, livrables attendus, technologies."
      />
      <TextField
        label="Catégorie"
        required
        maxLength={60}
        value={form.categorie}
        onChange={update("categorie")}
        error={errors.categorie}
        placeholder="Développement web, IA, réseaux…"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Date de début" type="date" required value={form.dateDebut} onChange={update("dateDebut")} error={errors.dateDebut} />
        <TextField label="Date limite" type="date" required value={form.deadline} onChange={update("deadline")} error={errors.deadline} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Statut" value={form.statut} onChange={update("statut")} options={toOptions(PROJECT_STATUTS)} />
        <SelectField label="Visibilité" value={form.visibility} onChange={update("visibility")} options={VISIBILITY_OPTIONS} />
      </div>

      <div className="flex justify-end gap-2 border-t border-line pt-5">
        <ButtonLink to={cancelTo} variant="secondary">
          Annuler
        </ButtonLink>
        <Button type="submit" loading={pending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
