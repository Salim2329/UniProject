import { useCallback, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CalendarDays, LogOut, Pencil, Tag, Trash2, UserPlus } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  CardBody,
  ConfirmDialog,
  ErrorState,
  LabelBadge,
  PageHeader,
  PageLoader,
  Tabs,
  UserLabel,
  useToast,
} from "../../components/ui/index.js";
import { formatDate, relativeDeadline } from "../../lib/format.js";
import { PROJECT_STATUTS, VISIBILITIES } from "../../lib/labels.js";
import useAsync from "../../lib/useAsync.js";
import NotFoundPage from "../../app/NotFoundPage.jsx";
import { useAuth } from "../auth/authContext.js";
import { membershipsApi } from "../memberships/membershipsApi.js";
import TasksPanel from "../tasks/components/TasksPanel.jsx";
import MembersPanel from "./components/MembersPanel.jsx";
import RequestsPanel from "./components/RequestsPanel.jsx";
import { projectsApi } from "./projectsApi.js";

function Overview({ project }) {
  const rows = [
    { icon: Tag, label: "Catégorie", value: project.categorie },
    { icon: CalendarDays, label: "Début", value: formatDate(project.dateDebut) },
    {
      icon: CalendarDays,
      label: "Date limite",
      value: (
        <>
          {formatDate(project.deadline)}
          {project.statut !== "termine" && (
            <span className="ml-1.5 text-fg-subtle">({relativeDeadline(project.deadline)})</span>
          )}
        </>
      ),
    },
  ];

  return (
    <Card>
      <CardBody className="grid gap-6 md:grid-cols-[1fr_16rem]">
        <div>
          <h2 className="mb-2 text-xs font-semibold tracking-wide text-fg-muted uppercase">Description</h2>
          <p className="text-sm leading-relaxed whitespace-pre-line text-fg">{project.description}</p>
        </div>
        <dl className="flex flex-col gap-3 border-t border-line pt-4 text-sm md:border-t-0 md:border-l md:pt-0 md:pl-6">
          {rows.map(({ icon: Icon, label, value }) => (
            <div key={label}>
              <dt className="flex items-center gap-1.5 text-xs text-fg-muted">
                <Icon className="size-3.5" aria-hidden="true" />
                {label}
              </dt>
              <dd className="mt-0.5 text-fg">{value}</dd>
            </div>
          ))}
          <div>
            <dt className="text-xs text-fg-muted">Encadrant</dt>
            <dd className="mt-1">
              {project.supervisorId ? <UserLabel user={project.supervisorId} /> : <span className="text-fg-subtle">Aucun</span>}
            </dd>
          </div>
        </dl>
      </CardBody>
    </Card>
  );
}

function JoinAction({ project, viewer, onChange }) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const membership = viewer.pendingMembership;

  if (viewer.isTeam || project.visibility !== "public") return null;

  const run = async (action, message) => {
    setPending(true);
    try {
      await action();
      toast.success(message);
      onChange();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPending(false);
    }
  };

  if (membership?.type === "invitation") {
    return (
      <ButtonLink to="/invitations" variant="primary">
        Répondre à l'invitation
      </ButtonLink>
    );
  }
  if (membership) {
    return (
      <Button variant="secondary" loading={pending} onClick={() => run(() => membershipsApi.cancel(membership.id), "Demande annulée.")}>
        Annuler ma demande
      </Button>
    );
  }
  return (
    <Button
      icon={UserPlus}
      loading={pending}
      onClick={() => run(() => membershipsApi.requestToJoin(project.id), "Demande envoyée au propriétaire.")}
    >
      Demander à rejoindre
    </Button>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(() => projectsApi.get(id), [id]);
  const { data, error, loading, reload } = useAsync(load);

  if (loading && !data) return <PageLoader />;
  if (error?.status === 404 || error?.status === 400) return <NotFoundPage />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const { project, members, viewer } = data;
  const team = [project.owner, ...members.map((m) => m.user)];

  const tabs = [
    viewer.isTeam && { value: "tasks", label: "Tâches" },
    { value: "members", label: "Équipe", count: team.length },
    viewer.isOwner && { value: "requests", label: "En attente" },
  ].filter(Boolean);
  const tab = tabs.some((t) => t.value === params.get("tab")) ? params.get("tab") : tabs[0].value;

  const handleDelete = async () => {
    await projectsApi.remove(project.id);
    toast.success("Projet supprimé.");
    navigate("/projects", { replace: true });
  };

  const handleLeave = async () => {
    await projectsApi.removeMember(project.id, user.id);
    toast.success("Vous avez quitté le projet.");
    navigate("/projects", { replace: true });
  };

  return (
    <>
      <PageHeader
        title={project.titre}
        back={{ to: "/projects", label: "Projets" }}
        meta={
          <>
            <LabelBadge map={PROJECT_STATUTS} value={project.statut} />
            <LabelBadge map={VISIBILITIES} value={project.visibility} />
            {viewer.isOwner && <Badge tone="accent">Vous êtes propriétaire</Badge>}
            {viewer.isMember && <Badge tone="accent">Membre</Badge>}
            {viewer.isSupervisor && <Badge tone="accent">Vous encadrez ce projet</Badge>}
            <span className="text-xs text-fg-muted">Créé par {project.owner?.nom}</span>
          </>
        }
        actions={
          <>
            {viewer.canManage && (
              <>
                <ButtonLink to={`/projects/${project.id}/edit`} variant="secondary" icon={Pencil}>
                  Modifier
                </ButtonLink>
                <Button variant="danger-ghost" icon={Trash2} onClick={() => setConfirm("delete")}>
                  Supprimer
                </Button>
              </>
            )}
            {viewer.isMember && (
              <Button variant="secondary" icon={LogOut} onClick={() => setConfirm("leave")}>
                Quitter le projet
              </Button>
            )}
            <JoinAction project={project} viewer={viewer} onChange={reload} />
          </>
        }
      />

      <div className="flex flex-col gap-6">
        <Overview project={project} />

        {!viewer.isTeam && (
          <Alert tone="info">
            Les tâches de ce projet sont visibles par son équipe uniquement.
            {project.visibility === "public" && " Demandez à le rejoindre pour participer."}
          </Alert>
        )}
        {viewer.isSupervisor && !viewer.canContribute && (
          <Alert tone="info">En tant qu'encadrant, vous consultez les tâches sans pouvoir les modifier.</Alert>
        )}

        <div>
          <Tabs
            tabs={tabs}
            value={tab}
            onChange={(value) => setParams({ tab: value }, { replace: true })}
            label="Sections du projet"
            className="mb-4"
          />
          {tab === "tasks" && <TasksPanel projectId={project.id} viewer={viewer} team={team} />}
          {tab === "members" && <MembersPanel project={project} members={members} viewer={viewer} onChange={reload} />}
          {tab === "requests" && <RequestsPanel projectId={project.id} onChange={reload} />}
        </div>
      </div>

      <ConfirmDialog
        open={confirm === "delete"}
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
        title="Supprimer le projet"
        description={`« ${project.titre} » sera supprimé avec toutes ses tâches, invitations et demandes. Cette action est définitive.`}
        confirmLabel="Supprimer le projet"
      />
      <ConfirmDialog
        open={confirm === "leave"}
        onClose={() => setConfirm(null)}
        onConfirm={handleLeave}
        title="Quitter le projet"
        description="Vous perdrez l'accès aux tâches et vos tâches assignées seront libérées. Le propriétaire pourra vous réinviter."
        confirmLabel="Quitter"
      />
    </>
  );
}
