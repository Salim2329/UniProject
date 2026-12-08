import { useState } from "react";
import { apiFetch } from "../api.js";
import useAuth from "../hooks/useAuth.js";
import {
  fieldErrorClass,
  inputClass,
  labelClass,
  outlineButtonClass,
  panelClass,
  primaryButtonClass,
  successClass,
} from "../styles.js";
import { checkEmail } from "../validation.js";

export default function InviteMember({ projectId, members }) {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [found, setFound] = useState(null);
  const [searching, setSearching] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    setFound(null);
    setSuccess("");

    const emailError = checkEmail(email);
    if (emailError !== "") {
      setError(emailError);
      return;
    }

    setSearching(true);
    setError("");
    try {
      const json = await apiFetch(`/users/search?email=${encodeURIComponent(email.trim())}`);
      if (json.user.id === user.id) {
        setError("Il s'agit de votre propre compte.");
      } else if (members.some((member) => member.id === json.user.id)) {
        setError(`${json.user.nom} est déjà membre de ce projet.`);
      } else {
        setFound(json.user);
      }
    } catch (err) {
      setError(err.status === 404 ? "Aucun utilisateur n'a cet e-mail." : err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleInvite = async () => {
    setInviting(true);
    setError("");
    try {
      await apiFetch("/memberships", {
        method: "POST",
        body: { projectId, type: "invitation", targetUserId: found.id },
      });
      setSuccess(`Invitation envoyée à ${found.nom}.`);
      setFound(null);
      setEmail("");
    } catch (err) {
      setError(err.message);
    } finally {
      setInviting(false);
    }
  };

  return (
    <section className={panelClass}>
      <h2 className="mb-1 text-lg font-semibold">Inviter un camarade</h2>
      <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
        Saisissez l'adresse e-mail exacte de la personne à inviter.
      </p>

      <form onSubmit={handleSearch} noValidate className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor="invite-email" className={labelClass}>
            E-mail
          </label>
          <input
            id="invite-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>
        <button type="submit" disabled={searching} className={primaryButtonClass}>
          {searching ? "Recherche…" : "Rechercher"}
        </button>
      </form>

      {error !== "" && <p className={fieldErrorClass}>{error}</p>}
      {success !== "" && <p className={successClass}>{success}</p>}

      {found !== null && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span>
            Utilisateur trouvé : <strong>{found.nom}</strong>
          </span>
          <button onClick={handleInvite} disabled={inviting} className={primaryButtonClass}>
            {inviting ? "Envoi…" : `Inviter ${found.nom}`}
          </button>
          <button
            onClick={() => setFound(null)}
            disabled={inviting}
            className={outlineButtonClass}
          >
            Annuler
          </button>
        </div>
      )}
    </section>
  );
}