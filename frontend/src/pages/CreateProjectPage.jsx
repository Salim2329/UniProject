import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";
import FormField from "../components/FormField.jsx";
import SelectField from "../components/SelectField.jsx";
import {
  contentClass,
  linkClass,
  panelClass,
  serverErrorClass,
  submitClass,
} from "../styles.js";
import { validateProject } from "../validation.js";

const VISIBILITY_OPTIONS = [
  { value: "private", label: "Privé" },
  { value: "public", label: "Public" },
];

const initialForm = {
  titre: "",
  description: "",
  categorie: "",
  dateDebut: "",
  deadline: "",
  visibility: "private",
};

export default function CreateProjectPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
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
      await apiFetch("/projects", {
        method: "POST",
        body: {
          titre: form.titre.trim(),
          description: form.description.trim(),
          categorie: form.categorie.trim(),
          dateDebut: form.dateDebut,
          deadline: form.deadline,
          visibility: form.visibility,
        },
      });
      navigate("/projects");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={contentClass}>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-4 text-2xl font-bold">Nouveau projet</h1>

        <div className={panelClass}>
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

            <SelectField
              label="Visibilité"
              name="visibility"
              value={form.visibility}
              onChange={handleChange}
              options={VISIBILITY_OPTIONS}
              hint="Un projet privé n'est visible que par vous, ses membres et son encadrant."
            />

            {serverError !== "" && <p className={serverErrorClass}>{serverError}</p>}

            <button type="submit" disabled={loading} className={submitClass}>
              {loading ? "Création…" : "Créer le projet"}
            </button>
          </form>

          <p className="mt-4 text-sm">
            <Link to="/projects" className={linkClass}>
              Annuler
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}