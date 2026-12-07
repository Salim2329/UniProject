import { useState } from "react";
import { UserMinus, UserPlus } from "lucide-react";
import { Badge, Button, Card, CardHeader, ConfirmDialog, UserLabel, useToast } from "../../../components/ui/index.js";
import { formatDate } from "../../../lib/format.js";
import { projectsApi } from "../projectsApi.js";
import InviteDialog from "./InviteDialog.jsx";

export default function MembersPanel({ project, members, viewer, onChange }) {
  const toast = useToast();
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState(null);

  const handleRemove = async () => {
    await projectsApi.removeMember(project.id, removing.id);
    toast.success(`${removing.nom} a été retiré du projet.`);
    onChange();
  };

  return (
    <Card>
      <CardHeader
        title="Équipe"
        description={`${members.length + 1} personne${members.length ? "s" : ""}`}
        actions={
          viewer.isOwner && (
            <Button size="sm" variant="secondary" icon={UserPlus} onClick={() => setInviting(true)}>
              Inviter
            </Button>
          )
        }
      />
      <ul className="divide-y divide-line">
        <li className="flex items-center justify-between gap-3 px-5 py-3">
          <UserLabel user={project.owner} size="md" detail="Propriétaire" />
          <Badge tone="accent">Propriétaire</Badge>
        </li>
        {members.map(({ user, joinedAt }) => (
          <li key={user.id} className="flex items-center justify-between gap-3 px-5 py-3">
            <UserLabel user={user} size="md" detail={`Membre depuis le ${formatDate(joinedAt)}`} />
            {viewer.isOwner && (
              <Button
                variant="danger-ghost"
                size="icon"
                icon={UserMinus}
                onClick={() => setRemoving(user)}
                aria-label={`Retirer ${user.nom}`}
              />
            )}
          </li>
        ))}
      </ul>

      <InviteDialog
        open={inviting}
        projectId={project.id}
        onClose={() => setInviting(false)}
        onInvited={(user) => {
          toast.success(`Invitation envoyée à ${user.nom}.`);
          onChange();
        }}
      />
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={handleRemove}
        title="Retirer ce membre"
        description={`${removing?.nom ?? ""} n'aura plus accès au projet et ses tâches seront désassignées.`}
        confirmLabel="Retirer"
      />
    </Card>
  );
}
