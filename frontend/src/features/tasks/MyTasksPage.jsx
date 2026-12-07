import { useCallback, useState } from "react";
import { ListChecks } from "lucide-react";
import {
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoader,
  SegmentedControl,
  useToast,
} from "../../components/ui/index.js";
import { TASK_STATUTS, toOptions } from "../../lib/labels.js";
import useAsync from "../../lib/useAsync.js";
import TaskTable from "./components/TaskTable.jsx";
import { tasksApi } from "./tasksApi.js";

const FILTERS = [{ value: "", label: "Toutes" }, ...toOptions(TASK_STATUTS)];

export default function MyTasksPage() {
  const toast = useToast();
  const [statut, setStatut] = useState("");
  const load = useCallback(() => tasksApi.list({ assignedTo: "me", statut }), [statut]);
  const { data: tasks, error, loading, reload } = useAsync(load);

  const handleStatusChange = async (task, value) => {
    try {
      await tasksApi.update(task.id, { statut: value });
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        title="Mes tâches"
        description="Toutes les tâches qui vous sont assignées, tous projets confondus, triées par échéance."
      />
      <Card>
        <div className="border-b border-line px-4 py-3">
          <SegmentedControl options={FILTERS} value={statut} onChange={setStatut} label="Filtrer par statut" />
        </div>
        {loading && !tasks ? (
          <PageLoader />
        ) : error ? (
          <ErrorState error={error} onRetry={reload} className="m-4" />
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title={statut ? "Aucune tâche avec ce statut" : "Aucune tâche assignée"}
            description="Les tâches qu'un membre de vos projets vous assigne apparaissent ici."
          />
        ) : (
          <TaskTable tasks={tasks} showProject canChangeStatus={() => true} onStatusChange={handleStatusChange} />
        )}
      </Card>
    </>
  );
}
