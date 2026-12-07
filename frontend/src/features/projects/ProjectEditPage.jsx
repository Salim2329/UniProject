import { useCallback } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Card, ErrorState, PageHeader, PageLoader, useToast } from "../../components/ui/index.js";
import useAsync from "../../lib/useAsync.js";
import NotFoundPage from "../../app/NotFoundPage.jsx";
import ProjectForm from "./components/ProjectForm.jsx";
import { projectsApi } from "./projectsApi.js";

export default function ProjectEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const load = useCallback(() => projectsApi.get(id), [id]);
  const { data, error, loading, reload } = useAsync(load);

  if (loading) return <PageLoader />;
  if (error?.status === 404 || error?.status === 400) return <NotFoundPage />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data.viewer.canManage) return <Navigate to={`/projects/${id}`} replace />;

  const handleSubmit = async (form) => {
    await projectsApi.update(id, form);
    toast.success("Projet mis à jour.");
    navigate(`/projects/${id}`);
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageHeader title="Modifier le projet" back={{ to: `/projects/${id}`, label: data.project.titre }} />
      <Card className="p-5 sm:p-6">
        <ProjectForm
          project={data.project}
          submitLabel="Enregistrer"
          cancelTo={`/projects/${id}`}
          onSubmit={handleSubmit}
        />
      </Card>
    </div>
  );
}
