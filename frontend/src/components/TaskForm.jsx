import { useState } from "react";
import { outlineButtonClass, primaryButtonClass, serverErrorClass } from "../styles.js";
import { validateTask } from "../validation.js";
import FormField from "./FormField.jsx";
import SelectField from "./SelectField.jsx";

const PRIORITE_OPTIONS = [
  { value: "faible", label: "Faible" },
  { value: "moyenne", label: "Moyenne" },
  { value: "elevee", label: "Élevée" },
];

const STATUT_OPTIONS = [
  { value: "a_faire", label: "À faire" },
  { value: "en_cours", label: "En cours" },
  { value: "terminee", label: "Terminée" },
];

// onSubmit(payload) est asynchrone ; s'il lève une erreur, son message s'affiche.
export default function TaskForm({
  initialValues,
  teamOptions,
  onSubmit,
  submitLabel,
  loadingLabel,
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

    const newErrors = validateTask(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    setServerError("");
    try {
      await onSubmit({
        titre: form.titre.trim(),
        description: form.description.trim(),
        priorite: form.priorite,
        statut: form.statut,
        deadline: form.deadline === "" ? null : form.deadline,
        assignedTo: form.assignedTo === "" ? null : form.assignedTo,
      });
    } catch (err) {
      setServerError(err.message);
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
        label="Description (facultative)"
        name="description"
        value={form.description}
        onChange={handleChange}
        multiline
      />

      <div className="grid gap-x-4 sm:grid-cols-2">
        <SelectField
          label="Priorité"
          name="priorite"
          value={form.priorite}
          onChange={handleChange}
          options={PRIORITE_OPTIONS}
        />
        <SelectField
          label="Statut"
          name="statut"
          value={form.statut}
          onChange={handleChange}
          options={STATUT_OPTIONS}
        />
        <FormField
          label="Échéance (facultative)"
          name="deadline"
          type="date"
          value={form.deadline}
          onChange={handleChange}
        />
        <SelectField
          label="Assignée à"
          name="assignedTo"
          value={form.assignedTo}
          onChange={handleChange}
          options={teamOptions}
        />
      </div>

      {serverError !== "" && <p className={serverErrorClass}>{serverError}</p>}

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={loading} className={primaryButtonClass}>
          {loading ? loadingLabel : submitLabel}
        </button>
        <button type="button" onClick={onCancel} disabled={loading} className={outlineButtonClass}>
          Annuler
        </button>
      </div>
    </form>
  );
}