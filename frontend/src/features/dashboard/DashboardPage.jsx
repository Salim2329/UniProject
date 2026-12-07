import { Link } from "react-router-dom";
import { CalendarClock, FolderKanban, Plus } from "lucide-react";
import {
  Alert,
  ButtonLink,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoader,
  ProgressBar,
  StatCard,
} from "../../components/ui/index.js";
import cx from "../../lib/cx.js";
import { formatDate, plural, relativeDeadline } from "../../lib/format.js";
import useAsync from "../../lib/useAsync.js";
import { useAuth } from "../auth/authContext.js";
import { dashboardApi } from "./dashboardApi.js";

function DeadlineList({ title, tasks, tone, empty }) {
  return (
    <Card>
      <CardHeader title={title} description={plural(tasks.length, "tâche")} />
      {tasks.length === 0 ? (
        <p className="px-5 py-6 text-sm text-fg-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-line">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-fg">{task.titre}</p>
                {task.projectId && (
                  <Link to={`/projects/${task.projectId.id}`} className="truncate text-xs text-fg-muted hover:text-accent">
                    {task.projectId.titre}
                  </Link>
                )}
              </div>
              <div className="shrink-0 text-right text-xs">
                <p className={cx("font-medium tabular-nums", tone === "danger" ? "text-danger" : "text-warning")}>
                  {formatDate(task.deadline)}
                </p>
                <p className="text-fg-subtle">{relativeDeadline(task.deadline)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(dashboardApi.get);
  const firstName = user.nom.split(" ")[0];

  if (loading && !data) return <PageLoader />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const { tasks } = data;
  const projectCount = data.projectsCreated + data.projectsJoined;

  return (
    <>
      <PageHeader
        title={`Bonjour, ${firstName}`}
        description={`${plural(data.projectsCreated, "projet créé", "projets créés")}, ${plural(data.projectsJoined, "projet rejoint", "projets rejoints")}${data.projectsSupervised ? `, ${plural(data.projectsSupervised, "projet encadré", "projets encadrés")}` : ""}.`}
        actions={
          <ButtonLink to="/projects/new" icon={Plus}>
            Nouveau projet
          </ButtonLink>
        }
      />

      {data.pendingInvitations > 0 && (
        <Alert
          tone="info"
          className="mb-6"
          action={
            <ButtonLink to="/invitations" variant="secondary" size="sm">
              Voir
            </ButtonLink>
          }
        >
          {data.pendingInvitations === 1
            ? "Une invitation ou demande attend votre réponse."
            : `${data.pendingInvitations} invitations ou demandes attendent votre réponse.`}
        </Alert>
      )}

      <section aria-label="Mes tâches" className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="À faire" value={tasks.aFaire} />
        <StatCard label="En cours" value={tasks.enCours} />
        <StatCard label="Terminées" value={tasks.terminees} tone="success" />
        <StatCard label="Sous 7 jours" value={tasks.dueSoon} tone={tasks.dueSoon ? "warning" : "neutral"} />
        <StatCard label="En retard" value={tasks.overdue} tone={tasks.overdue ? "danger" : "neutral"} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader
            title="Avancement des projets"
            description="Part des tâches terminées, par date limite."
            actions={
              <Link to="/projects?filter=mine" className="text-xs font-medium text-accent hover:underline">
                Tous mes projets
              </Link>
            }
          />
          {projectCount === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="Aucun projet"
              description={
                data.projectsSupervised
                  ? "Vous ne participez à aucun projet, mais vous en encadrez."
                  : "Créez un projet ou rejoignez un projet public pour commencer."
              }
              action={
                data.projectsSupervised ? (
                  <ButtonLink to="/supervised" variant="secondary">
                    Voir les projets encadrés
                  </ButtonLink>
                ) : (
                  <ButtonLink to="/projects?filter=public" variant="secondary">
                    Parcourir les projets publics
                  </ButtonLink>
                )
              }
            />
          ) : (
            <ul className="divide-y divide-line">
              {data.projectsProgress.map((project) => (
                <li key={project.projectId} className="px-5 py-3.5">
                  <div className="mb-2 flex items-baseline justify-between gap-3">
                    <Link to={`/projects/${project.projectId}`} className="truncate text-sm font-medium text-fg hover:text-accent">
                      {project.titre}
                    </Link>
                    <span className="shrink-0 text-xs text-fg-muted tabular-nums">
                      {project.doneTasks}/{project.totalTasks} · {project.progress} %
                    </span>
                  </div>
                  <ProgressBar value={project.progress} label={`Avancement de ${project.titre}`} />
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-fg-subtle">
                    <CalendarClock className="size-3.5" aria-hidden="true" />
                    Date limite : {formatDate(project.deadline)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="flex flex-col gap-6">
          <DeadlineList title="En retard" tasks={data.overdueTasks} tone="danger" empty="Aucune tâche en retard." />
          <DeadlineList
            title="À rendre sous 7 jours"
            tasks={data.dueSoonTasks}
            tone="warning"
            empty="Rien d'urgent cette semaine."
          />
        </div>
      </div>
    </>
  );
}
