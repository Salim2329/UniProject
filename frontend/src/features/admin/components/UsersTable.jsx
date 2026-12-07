import { useCallback, useState } from "react";
import { Search, Users } from "lucide-react";
import {
  Card,
  EmptyState,
  ErrorState,
  Input,
  PageLoader,
  Select,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  UserLabel,
  useToast,
} from "../../../components/ui/index.js";
import { formatDate } from "../../../lib/format.js";
import { ROLES, toOptions } from "../../../lib/labels.js";
import useAsync from "../../../lib/useAsync.js";
import useDebouncedValue from "../../../lib/useDebouncedValue.js";
import { useAuth } from "../../auth/authContext.js";
import { adminApi } from "../adminApi.js";

export default function UsersTable({ onChange }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const q = useDebouncedValue(query.trim());
  const load = useCallback(() => adminApi.users(q), [q]);
  const { data: users, error, loading, reload } = useAsync(load);

  const changeRole = async (user, role) => {
    try {
      await adminApi.setRole(user.id, role);
      toast.success(`${user.nom} est maintenant ${ROLES[role].label.toLowerCase()}.`);
      reload();
      onChange();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Card>
      <div className="border-b border-line px-4 py-3">
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nom ou e-mail"
            aria-label="Rechercher un utilisateur"
            size="sm"
            className="w-full pl-9"
          />
        </div>
      </div>
      {loading && !users ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} className="m-4" />
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="Aucun utilisateur trouvé" />
      ) : (
        <Table>
          <THead>
            <TH className="w-full">Utilisateur</TH>
            <TH>Rôle</TH>
            <TH className="text-right">Projets</TH>
            <TH>Inscription</TH>
          </THead>
          <TBody>
            {users.map((user) => (
              <TR key={user.id}>
                <TD>
                  <UserLabel user={user} detail={user.email} size="md" />
                </TD>
                <TD>
                  {user.id === me.id ? (
                    <span className="text-xs text-fg-muted">Vous</span>
                  ) : (
                    <Select
                      value={user.role}
                      options={toOptions(ROLES)}
                      onChange={(event) => changeRole(user, event.target.value)}
                      aria-label={`Rôle de ${user.nom}`}
                      size="sm"
                      className="w-40"
                    />
                  )}
                </TD>
                <TD className="text-right tabular-nums">{user.projects}</TD>
                <TD className="whitespace-nowrap text-fg-muted">{formatDate(user.createdAt)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}
