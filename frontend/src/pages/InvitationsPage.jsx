import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api.js";
import Badge from "../components/Badge.jsx";
import Loading from "../components/Loading.jsx";
import { formatDate } from "../format.js";
import useAuth from "../hooks/useAuth.js";
import {
  contentClass,
  errorClass,
  linkClass,
  outlineButtonClass,
  panelClass,
  serverErrorClass,
  smallButtonClass,
  smallPrimaryButtonClass,
  titleClass,
} from "../styles.js";

const describe = (item, isSent) => {
  const titre = item.projectTitre ?? "projet supprimé";

  if (isSent) {
    return item.type === "invitation"
      ? `Invitation envoyée à ${item.targetNom ?? "un utilisateur"} pour le projet « ${titre} »`
      : `Demande envoyée pour rejoindre le projet « ${titre} »`;
  }
  return item.type === "invitation"
    ? `${item.ownerNom ?? "Un utilisateur"} vous invite à rejoindre le projet « ${titre} »`
    : `${item.ownerNom ?? "Un utilisateur"} demande à rejoindre votre projet « ${titre} »`;
};

function MembershipRow({ item, isSent, canRespond, busy, onRespond }) {
  // Une invitation en attente vers un projet privé n'est pas ouvrable
  const canOpen = isSent || item.type === "demande" || item.statut === "accepted";

  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{describe(item, isSent)}</span>
        <Badge kind="adhesion" value={item.statut} />
      </div>

      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {item.type === "invitation" ? "Invitation" : "Demande d'adhésion"} du{" "}
        {formatDate(item.createdAt)}
        {canOpen && (
          <>
            {" · "}
            <Link to={`/projects/${item.projectId}`} className={linkClass}>
              Voir le projet
            </Link>
          </>
        )}
      </p>

      {canRespond && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            onClick={() => onRespond(item, "accepted")}
            disabled={busy}
            className={smallPrimaryButtonClass}
          >
            {busy ? "Envoi…" : "Accepter"}
          </button>
          <button
            onClick={() => onRespond(item, "rejected")}
            disabled={busy}
            className={smallButtonClass}
          >
            Refuser
          </button>
        </div>
      )}
    </li>
  );
}

function Section({ title, count, emptyText, children }) {
  return (
    <section className={panelClass}>
      <h2 className="mb-2 text-lg font-semibold">
        {title} ({count})
      </h2>
      {count === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-700">{children}</ul>
      )}
    </section>
  );
}

export default function InvitationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setErreur("");
      try {
        const json = await apiFetch("/memberships");
        if (!cancelled) setItems(json.memberships);
      } catch (err) {
        if (!cancelled) setErreur(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRespond = async (item, statut) => {
    setBusyId(item._id);
    setActionError("");
    try {
      const json = await apiFetch(`/memberships/${item._id}`, {
        method: "PUT",
        body: { statut },
      });
      // Seul le statut change : on garde les titres et les noms déjà reçus
      setItems((current) =>
        current.map((m) =>
          m._id === item._id ? { ...m, statut: json.membership.statut } : m
        )
      );
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Loading message="Chargement des invitations…" />;

  if (erreur !== "") {
    return (
      <div className={contentClass}>
        <h1 className={titleClass}>Invitations</h1>
        <p className={errorClass}>{erreur}</p>
        <button
          onClick={() => setReloadKey(reloadKey + 1)}
          className={outlineButtonClass}
        >
          Réessayer
        </button>
      </div>
    );
  }

  // Valeurs dérivées, calculées directement (R8.8)
  const received = items.filter((m) => m.targetUserId === user.id);
  const sent = items.filter((m) => m.owner === user.id);
  const toHandle = received.filter((m) => m.statut === "pending");
  const handled = received.filter((m) => m.statut !== "pending");

  return (
    <div className={contentClass}>
      <h1 className="text-2xl font-bold">Invitations et demandes</h1>
      <p className="mb-6 mt-1">
        Les invitations que l'on vous envoie, les demandes d'adhésion à vos projets et
        celles que vous avez envoyées.
      </p>

      {actionError !== "" && <p className={serverErrorClass}>{actionError}</p>}

      <div className="space-y-4">
        <Section title="À traiter" count={toHandle.length} emptyText="Rien à traiter.">
          {toHandle.map((item) => (
            <MembershipRow
              key={item._id}
              item={item}
              isSent={false}
              canRespond
              busy={busyId === item._id}
              onRespond={handleRespond}
            />
          ))}
        </Section>

        <Section
          title="Envoyées"
          count={sent.length}
          emptyText="Vous n'avez envoyé aucune invitation ni demande."
        >
          {sent.map((item) => (
            <MembershipRow
              key={item._id}
              item={item}
              isSent
              canRespond={false}
              busy={false}
              onRespond={handleRespond}
            />
          ))}
        </Section>

        <Section
          title="Historique des réponses"
          count={handled.length}
          emptyText="Aucune réponse pour le moment."
        >
          {handled.map((item) => (
            <MembershipRow
              key={item._id}
              item={item}
              isSent={false}
              canRespond={false}
              busy={false}
              onRespond={handleRespond}
            />
          ))}
        </Section>
      </div>
    </div>
  );
}