import { useCallback, useState } from "react";
import { Inbox } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  PageLoader,
  UserLabel,
  useToast,
} from "../../../components/ui/index.js";
import { formatDate } from "../../../lib/format.js";
import useAsync from "../../../lib/useAsync.js";
import { membershipsApi } from "../../memberships/membershipsApi.js";
import { projectsApi } from "../projectsApi.js";

export default function RequestsPanel({ projectId, onChange }) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const load = useCallback(() => projectsApi.requests(projectId), [projectId]);
  const { data: requests, error, loading, reload } = useAsync(load);

  const act = async (membership, action) => {
    setBusy(membership.id);
    try {
      if (action === "cancel") await membershipsApi.cancel(membership.id);
      else await membershipsApi.respond(membership.id, action);
      toast.success(
        { accepted: "Demande acceptée.", rejected: "Demande refusée.", cancel: "Invitation annulée." }[action]
      );
      reload();
      onChange();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card>
      <CardHeader title="Invitations et demandes en attente" description="Invitations que vous avez envoyées et demandes d'adhésion reçues." />
      {loading && !requests ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} className="m-4" />
      ) : requests.length === 0 ? (
        <EmptyState icon={Inbox} title="Rien en attente" description="Les nouvelles demandes d'adhésion apparaîtront ici." />
      ) : (
        <ul className="divide-y divide-line">
          {requests.map((membership) => (
            <li key={membership.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <UserLabel user={membership.member} size="md" detail={membership.member?.email} />
                <Badge tone={membership.type === "demande" ? "warning" : "neutral"}>
                  {membership.type === "demande" ? "Demande d'adhésion" : "Invitation envoyée"}
                </Badge>
                <span className="hidden text-xs text-fg-subtle sm:inline">{formatDate(membership.createdAt)}</span>
              </div>
              <div className="flex gap-2">
                {membership.type === "demande" ? (
                  <>
                    <Button size="sm" variant="secondary" disabled={busy === membership.id} onClick={() => act(membership, "rejected")}>
                      Refuser
                    </Button>
                    <Button size="sm" loading={busy === membership.id} onClick={() => act(membership, "accepted")}>
                      Accepter
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="ghost" loading={busy === membership.id} onClick={() => act(membership, "cancel")}>
                    Annuler l'invitation
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
