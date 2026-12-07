import { useNavigate } from "react-router-dom";
import { Card, PageHeader, useToast } from "../../components/ui/index.js";
import ProjectForm from "./components/ProjectForm.jsx";
import { projectsApi } from "./projectsApi.js";

export default function ProjectCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (data) => {
    const project = await projectsApi.create(data);
    toast.success("Projet créé.");
    navigate(`/projects/${project.id}`);
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageHeader
        title="Nouveau projet"
        description="Vous en serez le propriétaire : vous pourrez inviter des membres et répartir les tâches."
        back={{ to: "/projects", label: "Projets" }}
      />
      <Card className="p-5 sm:p-6">
        <ProjectForm submitLabel="Créer le projet" cancelTo="/projects" onSubmit={handleSubmit} />
      </Card>
    </div>
  );
}
