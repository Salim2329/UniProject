import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";
import ProjectForm from "../components/ProjectForm.jsx";
import { contentClass, linkClass, panelClass } from "../styles.js";

const initialValues = {
  titre: "",
  description: "",
  categorie: "",
  dateDebut: "",
  deadline: "",
  visibility: "private",
};

export default function CreateProjectPage() {
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    await apiFetch("/projects", { method: "POST", body: payload });
    navigate("/projects");
  };

  return (
    <div className={contentClass}>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-4 text-2xl font-bold">Nouveau projet</h1>

        <div className={panelClass}>
          <ProjectForm
            initialValues={initialValues}
            submitLabel="Créer le projet"
            loadingLabel="Création…"
            onSubmit={handleCreate}
          />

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