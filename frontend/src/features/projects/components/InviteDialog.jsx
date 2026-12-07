import { useEffect, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { Alert, Button, Input, Modal, Spinner, UserLabel } from "../../../components/ui/index.js";
import useDebouncedValue from "../../../lib/useDebouncedValue.js";
import { membershipsApi } from "../../memberships/membershipsApi.js";

function InviteSearch({ projectId, onInvited }) {
  const [query, setQuery] = useState("");
  const q = useDebouncedValue(query.trim());
  const [results, setResults] = useState({ q: "", users: [], error: "" });
  const [invited, setInvited] = useState([]);
  const [pendingId, setPendingId] = useState(null);
  const [inviteError, setInviteError] = useState("");

  useEffect(() => {
    if (q.length < 2) return;
    let active = true;
    membershipsApi
      .searchUsers(q, projectId)
      .then((users) => active && setResults({ q, users, error: "" }))
      .catch((err) => active && setResults({ q, users: [], error: err.message }));
    return () => {
      active = false;
    };
  }, [q, projectId]);

  const invite = async (user) => {
    setPendingId(user.id);
    setInviteError("");
    try {
      await membershipsApi.invite(projectId, user.id);
      setInvited((list) => [...list, user.id]);
      onInvited(user);
    } catch (err) {
      setInviteError(err.message);
    } finally {
      setPendingId(null);
    }
  };

  const searching = q.length >= 2 && results.q !== q;
  const showResults = q.length >= 2 && results.q === q;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
        <Input
          type="search"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nom ou e-mail (2 caractères minimum)"
          aria-label="Rechercher un utilisateur"
          className="w-full pl-9"
        />
      </div>

      {inviteError && <Alert tone="danger">{inviteError}</Alert>}
      {results.error && showResults && <Alert tone="danger">{results.error}</Alert>}

      <div className="min-h-32" aria-live="polite">
        {searching && (
          <p className="flex items-center gap-2 py-4 text-sm text-fg-muted">
            <Spinner size="sm" /> Recherche…
          </p>
        )}
        {showResults && results.users.length === 0 && !results.error && (
          <p className="py-4 text-sm text-fg-muted">Aucun utilisateur disponible pour « {q} ».</p>
        )}
        {showResults && results.users.length > 0 && (
          <ul className="divide-y divide-line rounded-md border border-line">
            {results.users.map((user) => {
              const done = invited.includes(user.id);
              return (
                <li key={user.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <UserLabel user={user} detail={user.email} size="md" />
                  <Button
                    size="sm"
                    variant={done ? "ghost" : "secondary"}
                    icon={done ? undefined : UserPlus}
                    disabled={done}
                    loading={pendingId === user.id}
                    onClick={() => invite(user)}
                  >
                    {done ? "Invité" : "Inviter"}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function InviteDialog({ open, projectId, onClose, onInvited }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Inviter des membres"
      description="La personne invitée devra accepter l'invitation depuis sa page Invitations."
    >
      <InviteSearch projectId={projectId} onInvited={onInvited} />
    </Modal>
  );
}
