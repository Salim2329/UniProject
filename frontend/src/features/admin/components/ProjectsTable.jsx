import { Link } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import {
  Card,
  EmptyState,
  ErrorState,
  LabelBadge,
  PageLoader,
  Select,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  useToast,
} from "../../../components/ui/index.js";
import { formatDate } from "../../../lib/format.js";
import { PROJECT_STATUTS, VISIBILITIES } from "../../../lib/labels.js";
import useAsync from "../../../lib/useAsync.js";
import { projectsApi } from "../../projects/projectsApi.js";
import { adminApi } from "../adminApi.js";

const loadAll = () => Promise.all([adminApi.projects(), adminApi.users()]);

export default function ProjectsTable({ onChange }) {
  const toast = useToast();
  const { data, error, loading, reload } = useAsync(loadAll);

  const assign = async (project, supervisorId) => {
    try {
      await projectsApi.setSupervisor(project.id, supervisorId || null);
      toast.success(supervisorId ? "Encadrant attribué." : "Encadrant retiré.");
      reload();
      onChange();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading && !data) return <PageLoader />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const [projects, users] = data;

  return (
    <Card>
      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="Aucun projet sur la plateforme" />
      ) : (
        <Table>
          <THead>
            <TH className="w-full min-w-56">Projet</TH>
            <TH>Propriétaire</TH>
            <TH>Statut</TH>
            <TH>Date limite</TH>
            <TH>Encadrant</TH>
          </THead>
          <TBody>
            {projects.map((project) => (
              <TR key={project.id}>
                <TD>
                  <Link to={`/projects/${project.id}`} className="font-medium text-fg hover:text-accent">
                    {project.titre}
                  </Link>
                  <p className="mt-0.5 flex items-center gap-2 text-xs text-fg-muted">
                    {project.categorie}
                    <LabelBadge map={VISIBILITIES} value={project.visibility} />
                  </p>
                </TD>
                <TD className="whitespace-nowrap">{project.owner?.nom ?? "—"}</TD>
                <TD>
                  <LabelBadge map={PROJECT_STATUTS} value={project.statut} />
                </TD>
                <TD className="whitespace-nowrap text-fg-muted tabular-nums">{formatDate(project.deadline)}</TD>
                <TD>
                  <Select
                    value={project.supervisorId?.id ?? ""}
                    onChange={(event) => assign(project, event.target.value)}
                    options={users
                      .filter((user) => user.id !== project.owner?.id)
                      .map((user) => ({ value: user.id, label: user.nom }))}
                    placeholder="Aucun encadrant"
                    aria-label={`Encadrant de ${project.titre}`}
                    size="sm"
                    className="w-48"
                  />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}
