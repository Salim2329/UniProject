import { useState } from "react";
import { outlineButtonClass, primaryButtonClass, serverErrorClass } from "../styles.js";
import { validateProject } from "../validation.js";
import FormField from "./FormField.jsx";
import SelectField from "./SelectField.jsx";

const VISIBILITY_OPTIONS = [
  { value: "private", label: "Privé" },
  { value: "public", label: "Public" },
];

const STATUT_OPTIONS = [
  { value: "planifie", label: "Planifié" },
  { value: "en_cours", label: "En cours" },
  { value: "termine", label: "Terminé" },
];

// onSubmit(payload) est asynchrone ; s'il lève une erreur, son message s'affiche.
export default function ProjectForm({
  initialValues,
  onSubmit,
  submitLabel,
  loadingLabel,
  showStatut = false,
  onCancel,
}) {
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateProject(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    setServerError("");
    try {
      const payload = {
        titre: form.titre.trim(),
        description: form.description.trim(),
        categorie: form.categorie.trim(),
        dateDebut: form.dateDebut,
        deadline: form.deadline,
        visibility: form.visibility,
      };
      if (showStatut) payload.statut = form.statut;

      await onSubmit(payload);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField
        label="Titre"
        name="titre"
        value={form.titre}
        onChange={handleChange}
        error={errors.titre ?? ""}
      />
      <FormField
        label="Description"
        name="description"
        value={form.description}
        onChange={handleChange}
        error={errors.description ?? ""}
        multiline
      />
      <FormField
        label="Catégorie"
        name="categorie"
        value={form.categorie}
        onChange={handleChange}
        error={errors.categorie ?? ""}
        placeholder="Ex. : Web, Mobile, IA"
      />

      <div className="grid gap-x-4 sm:grid-cols-2">
        <FormField
          label="Date de début"
          name="dateDebut"
          type="date"
          value={form.dateDebut}
          onChange={handleChange}
          error={errors.dateDebut ?? ""}
        />
        <FormField
          label="Date limite"
          name="deadline"
          type="date"
          value={form.deadline}
          onChange={handleChange}
          error={errors.deadline ?? ""}
        />
      </div>

      {showStatut && (
        <SelectField
          label="Statut"
          name="statut"
          value={form.statut}
          onChange={handleChange}
          options={STATUT_OPTIONS}
        />
      )}

      <SelectField
        label="Visibilité"
        name="visibility"
        value={form.visibility}
        onChange={handleChange}
        options={VISIBILITY_OPTIONS}
        hint="Un projet privé n'est visible que par son créateur, ses membres et son encadrant."
      />

      {serverError !== "" && <p className={serverErrorClass}>{serverError}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={loading} className={primaryButtonClass}>
          {loading ? loadingLabel : submitLabel}
        </button>
        {onCancel !== undefined && (
          <button type="button" onClick={onCancel} className={outlineButtonClass}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}