import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import {
  Button,
  LabelBadge,
  Select,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  UserLabel,
} from "../../../components/ui/index.js";
import cx from "../../../lib/cx.js";
import { daysUntil, formatDate, relativeDeadline } from "../../../lib/format.js";
import { PRIORITES, TASK_STATUTS, toOptions } from "../../../lib/labels.js";

const STATUT_OPTIONS = toOptions(TASK_STATUTS);

function Deadline({ task }) {
  if (!task.deadline) return <span className="text-fg-subtle">—</span>;
  const days = daysUntil(task.deadline);
  const open = task.statut !== "terminee";
  const overdue = open && days < 0;
  const soon = open && days >= 0 && days <= 3;
  return (
    <span className="flex flex-col">
      <span className={cx("tabular-nums", overdue && "font-medium text-danger", soon && "text-warning")}>
        {formatDate(task.deadline)}
      </span>
      {open && (overdue || soon) && (
        <span className={cx("text-xs", overdue ? "text-danger" : "text-warning")}>{relativeDeadline(task.deadline)}</span>
      )}
    </span>
  );
}

export default function TaskTable({
  tasks,
  showProject = false,
  canChangeStatus,
  canManage = () => false,
  onStatusChange,
  onEdit,
  onDelete,
}) {
  const hasActions = tasks.some((task) => canManage(task));

  return (
    <Table>
      <THead>
        <TH className="w-full min-w-56">Tâche</TH>
        {showProject && <TH>Projet</TH>}
        <TH>Priorité</TH>
        <TH>Statut</TH>
        <TH>Assignée à</TH>
        <TH>Échéance</TH>
        {hasActions && <TH className="text-right">Actions</TH>}
      </THead>
      <TBody>
        {tasks.map((task) => (
          <TR key={task.id}>
            <TD>
              <p className={cx("font-medium", task.statut === "terminee" ? "text-fg-muted line-through decoration-fg-subtle" : "text-fg")}>
                {task.titre}
              </p>
              {task.description && <p className="mt-0.5 line-clamp-1 text-xs text-fg-muted">{task.description}</p>}
            </TD>
            {showProject && (
              <TD className="whitespace-nowrap">
                {task.projectId ? (
                  <Link to={`/projects/${task.projectId.id}`} className="text-accent hover:underline">
                    {task.projectId.titre}
                  </Link>
                ) : (
                  "—"
                )}
              </TD>
            )}
            <TD>
              <LabelBadge map={PRIORITES} value={task.priorite} />
            </TD>
            <TD>
              {canChangeStatus(task) ? (
                <Select
                  value={task.statut}
                  options={STATUT_OPTIONS}
                  onChange={(event) => onStatusChange(task, event.target.value)}
                  aria-label={`Statut de « ${task.titre} »`}
                  size="sm"
                  className="w-32"
                />
              ) : (
                <LabelBadge map={TASK_STATUTS} value={task.statut} />
              )}
            </TD>
            <TD className="whitespace-nowrap">
              <UserLabel user={task.assignedTo} />
            </TD>
            <TD className="whitespace-nowrap">
              <Deadline task={task} />
            </TD>
            {hasActions && (
              <TD className="text-right whitespace-nowrap">
                {canManage(task) && (
                  <span className="inline-flex gap-1">
                    <Button variant="ghost" size="icon" icon={Pencil} onClick={() => onEdit(task)} aria-label={`Modifier « ${task.titre} »`} />
                    <Button variant="danger-ghost" size="icon" icon={Trash2} onClick={() => onDelete(task)} aria-label={`Supprimer « ${task.titre} »`} />
                  </span>
                )}
              </TD>
            )}
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
