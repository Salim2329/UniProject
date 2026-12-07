import { useState } from "react";
import { Alert, Button, Modal, SelectField, TextareaField, TextField } from "../../../components/ui/index.js";
import { toDateInput } from "../../../lib/format.js";
import { PRIORITES, TASK_STATUTS, toOptions } from "../../../lib/labels.js";

const initialForm = (task) => ({
  titre: task?.titre ?? "",
  description: task?.description ?? "",
  priorite: task?.priorite ?? "moyenne",
  statut: task?.statut ?? "a_faire",
  deadline: toDateInput(task?.deadline),
  assignedTo: task?.assignedTo?.id ?? "",
});

function TaskForm({ task, assignees, onSubmit, onClose }) {
  const [form, setForm] = useState(() => initialForm(task));
  const [error, setError] = useState("");
  const [titleError, setTitleError] = useState("");
  const [pending, setPending] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.titre.trim()) {
      setTitleError("Le titre est obligatoire.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await onSubmit({
        ...form,
        titre: form.titre.trim(),
        deadline: form.deadline || null,
        assignedTo: form.assignedTo || null,
      });
      onClose();
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  };

  const assigneeOptions = assignees.map((user) => ({ value: user.id, label: user.nom }));

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {error && <Alert tone="danger">{error}</Alert>}
      <TextField label="Titre" required maxLength={120} value={form.titre} onChange={update("titre")} error={titleError} autoFocus />
      <TextareaField label="Description" rows={3} maxLength={2000} value={form.description} onChange={update("description")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Priorité" value={form.priorite} onChange={update("priorite")} options={toOptions(PRIORITES)} />
        <SelectField label="Statut" value={form.statut} onChange={update("statut")} options={toOptions(TASK_STATUTS)} />
        <SelectField label="Assignée à" value={form.assignedTo} onChange={update("assignedTo")} options={assigneeOptions} placeholder="Non assignée" />
        <TextField label="Échéance" type="date" value={form.deadline} onChange={update("deadline")} />
      </div>
      <div className="-mx-5 -mb-4 mt-2 flex justify-end gap-2 border-t border-line bg-surface-muted/50 px-5 py-3">
        <Button variant="secondary" onClick={onClose} disabled={pending}>
          Annuler
        </Button>
        <Button type="submit" loading={pending}>
          {task ? "Enregistrer" : "Créer la tâche"}
        </Button>
      </div>
    </form>
  );
}

export default function TaskFormDialog({ open, task, assignees, onSubmit, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={task ? "Modifier la tâche" : "Nouvelle tâche"}>
      <TaskForm key={task?.id ?? "new"} task={task} assignees={assignees} onSubmit={onSubmit} onClose={onClose} />
    </Modal>
  );
}
