import { useCallback, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Inbox, Send } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LabelBadge,
  PageHeader,
  PageLoader,
  Tabs,
  UserLabel,
  useToast,
} from "../../components/ui/index.js";
import { formatDate } from "../../lib/format.js";
import { MEMBERSHIP_STATUTS } from "../../lib/labels.js";
import useAsync from "../../lib/useAsync.js";
import { membershipsApi } from "./membershipsApi.js";

const describe = (membership, box) => {
  if (box === "received") {
    return membership.type === "invitation"
      ? { person: membership.sender, text: "vous invite à rejoindre" }
      : { person: membership.member, text: "demande à rejoindre" };
  }
  return membership.type === "invitation"
    ? { person: membership.member, text: "invité(e) à rejoindre" }
    : { person: null, text: "Votre demande pour rejoindre" };
};

function MembershipRow({ membership, box, busy, onAction }) {
  const { person, text } = describe(membership, box);
  const pending = membership.statut === "pending";

  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        {person && <UserLabel user={person} size="md" />}
        <div className="min-w-0 text-sm">
          <p className="text-fg-muted">
            {text}{" "}
            <Link to={`/projects/${membership.projectId.id}`} className="font-medium text-fg hover:underline">
              {membership.projectId.titre}
            </Link>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
            <Badge>{membership.type === "invitation" ? "Invitation" : "Demande d'adhésion"}</Badge>
            {formatDate(membership.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {!pending && <LabelBadge map={MEMBERSHIP_STATUTS} value={membership.statut} />}
        {pending && box === "received" && (
          <>
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => onAction(membership, "rejected")}>
              Refuser
            </Button>
            <Button size="sm" loading={busy} onClick={() => onAction(membership, "accepted")}>
              Accepter
            </Button>
          </>
        )}
        {pending && box === "sent" && (
          <>
            <LabelBadge map={MEMBERSHIP_STATUTS} value="pending" />
            <Button size="sm" variant="ghost" loading={busy} onClick={() => onAction(membership, "cancel")}>
              Annuler
            </Button>
          </>
        )}
      </div>
    </li>
  );
}

const TOASTS = {
  accepted: "Accepté. Le projet compte un membre de plus.",
  rejected: "Refusé.",
  cancel: "Annulé.",
};

export default function InvitationsPage() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const box = params.get("box") === "sent" ? "sent" : "received";
  const [busy, setBusy] = useState(null);

  const load = useCallback(() => membershipsApi.list({ box }), [box]);
  const { data: memberships, error, loading, reload } = useAsync(load);

  const handleAction = async (membership, action) => {
    setBusy(membership.id);
    try {
      if (action === "cancel") await membershipsApi.cancel(membership.id);
      else await membershipsApi.respond(membership.id, action);
      toast.success(TOASTS[action]);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  };

  const pendingCount = memberships?.filter((m) => m.statut === "pending").length;

  return (
    <>
      <PageHeader
        title="Invitations"
        description="Invitations à rejoindre un projet et demandes d'adhésion, reçues ou envoyées."
      />
      <Tabs
        tabs={[
          { value: "received", label: "Reçues", count: box === "received" ? pendingCount : undefined },
          { value: "sent", label: "Envoyées", count: box === "sent" ? pendingCount : undefined },
        ]}
        value={box}
        onChange={(value) => setParams(value === "sent" ? { box: value } : {})}
        label="Boîte"
        className="mb-4"
      />
      <Card>
        {loading && !memberships ? (
          <PageLoader />
        ) : error ? (
          <ErrorState error={error} onRetry={reload} className="m-4" />
        ) : memberships.length === 0 ? (
          <EmptyState
            icon={box === "received" ? Inbox : Send}
            title={box === "received" ? "Aucune invitation reçue" : "Rien d'envoyé"}
            description={
              box === "received"
                ? "Les invitations à rejoindre un projet et les demandes sur vos projets publics arriveront ici."
                : "Invitez des membres depuis un de vos projets, ou demandez à rejoindre un projet public."
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {memberships.map((membership) => (
              <MembershipRow
                key={membership.id}
                membership={membership}
                box={box}
                busy={busy === membership.id}
                onAction={handleAction}
              />
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
