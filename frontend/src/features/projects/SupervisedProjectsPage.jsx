import { GraduationCap } from "lucide-react";
import { EmptyState, ErrorState, PageHeader, PageLoader } from "../../components/ui/index.js";
import useAsync from "../../lib/useAsync.js";
import ProjectCard, { ProjectGrid } from "./components/ProjectCard.jsx";
import { projectsApi } from "./projectsApi.js";

export default function SupervisedProjectsPage() {
  const { data: projects, error, loading, reload } = useAsync(projectsApi.supervised);

  return (
    <>
      <PageHeader
        title="Encadrement"
        description="Projets dont un administrateur vous a confié l'encadrement. Vous consultez leurs tâches et leur avancement en lecture seule."
      />
      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Aucun projet encadré"
          description="Lorsqu'un administrateur vous désignera comme encadrant d'un projet, il apparaîtra ici."
        />
      ) : (
        <ProjectGrid>
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </ProjectGrid>
      )}
    </>
  );
}
