import { useCallback, useMemo, useState } from "react";
import { ListChecks, Plus, Search } from "lucide-react";
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  PageLoader,
  SegmentedControl,
  Select,
  useToast,
} from "../../../components/ui/index.js";
import { PRIORITES, TASK_STATUTS, toOptions } from "../../../lib/labels.js";
import useAsync from "../../../lib/useAsync.js";
import useDebouncedValue from "../../../lib/useDebouncedValue.js";
import { useAuth } from "../../auth/authContext.js";
import { canChangeStatus, canManageTask } from "../permissions.js";
import { tasksApi } from "../tasksApi.js";
import TaskFormDialog from "./TaskFormDialog.jsx";
import TaskTable from "./TaskTable.jsx";

const STATUT_FILTERS = [{ value: "", label: "Toutes" }, ...toOptions(TASK_STATUTS)];

export default function TasksPanel({ projectId, viewer, team }) {
  const { user } = useAuth();
  const toast = useToast();
  const [filters, setFilters] = useState({ statut: "", priorite: "", assignedTo: "" });
  const [query, setQuery] = useState("");
  const q = useDebouncedValue(query.trim());
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => tasksApi.list({ projectId, ...filters, q }), [projectId, filters, q]);
  const { data: tasks, error, loading, reload } = useAsync(load);

  const assigneeFilters = useMemo(
    () => [
      { value: "me", label: "Moi" },
      { value: "none", label: "Non assignées" },
      ...team.filter((member) => member.id !== user.id).map((member) => ({ value: member.id, label: member.nom })),
    ],
    [team, user.id]
  );

  const setFilter = (field) => (value) => setFilters((prev) => ({ ...prev, [field]: value }));
  const filtered = Boolean(filters.statut || filters.priorite || filters.assignedTo || q);

  const handleSubmit = async (data) => {
    if (editing?.id) {
      await tasksApi.update(editing.id, data);
      toast.success("Tâche mise à jour.");
    } else {
      await tasksApi.create({ ...data, projectId });
      toast.success("Tâche créée.");
    }
    reload();
  };

  const handleStatusChange = async (task, statut) => {
    try {
      await tasksApi.update(task.id, { statut });
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    await tasksApi.remove(deleting.id);
    toast.success("Tâche supprimée.");
    reload();
  };

  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-line px-4 py-3 lg:flex-row lg:items-center">
        <SegmentedControl options={STATUT_FILTERS} value={filters.statut} onChange={setFilter("statut")} label="Filtrer par statut" />
        <div className="flex flex-1 flex-wrap items-center gap-2 lg:justify-end">
          <div className="relative min-w-40 flex-1 lg:max-w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher"
              aria-label="Rechercher une tâche"
              size="sm"
              className="w-full pl-9"
            />
          </div>
          <Select
            value={filters.priorite}
            onChange={(event) => setFilter("priorite")(event.target.value)}
            options={toOptions(PRIORITES)}
            placeholder="Toutes priorités"
            aria-label="Filtrer par priorité"
            size="sm"
            className="w-auto"
          />
          <Select
            value={filters.assignedTo}
            onChange={(event) => setFilter("assignedTo")(event.target.value)}
            options={assigneeFilters}
            placeholder="Tout le monde"
            aria-label="Filtrer par personne assignée"
            size="sm"
            className="w-auto"
          />
          {viewer.canContribute && (
            <Button size="sm" icon={Plus} onClick={() => setEditing({})}>
              Nouvelle tâche
            </Button>
          )}
        </div>
      </div>

      {loading && !tasks ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} className="m-4" />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={filtered ? "Aucune tâche ne correspond aux filtres" : "Aucune tâche pour l'instant"}
          description={
            filtered
              ? "Modifiez ou réinitialisez les filtres."
              : viewer.canContribute
                ? "Découpez le projet en tâches et répartissez-les entre les membres."
                : "L'équipe n'a pas encore créé de tâche."
          }
          action={
            !filtered &&
            viewer.canContribute && (
              <Button variant="secondary" icon={Plus} onClick={() => setEditing({})}>
                Ajouter une tâche
              </Button>
            )
          }
        />
      ) : (
        <TaskTable
          tasks={tasks}
          canChangeStatus={(task) => canChangeStatus(task, viewer, user)}
          canManage={(task) => canManageTask(task, viewer, user)}
          onStatusChange={handleStatusChange}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      )}

      <TaskFormDialog
        open={editing !== null}
        task={editing?.id ? editing : null}
        assignees={team}
        onSubmit={handleSubmit}
        onClose={() => setEditing(null)}
      />
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Supprimer la tâche"
        description={`« ${deleting?.titre ?? ""} » sera définitivement supprimée.`}
        confirmLabel="Supprimer"
      />
    </Card>
  );
}
