const badges = {
  // Priorité d'une tâche
  priorite: {
    faible: {
      label: "Faible",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    },
    moyenne: {
      label: "Moyenne",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    },
    elevee: {
      label: "Élevée",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    },
  },
  // Statut d'une tâche
  statut: {
    a_faire: {
      label: "À faire",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    },
    en_cours: {
      label: "En cours",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    },
    terminee: {
      label: "Terminée",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    },
  },
  // Statut d'un projet
  projet: {
    planifie: {
      label: "Planifié",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    },
    en_cours: {
      label: "En cours",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    },
    termine: {
      label: "Terminé",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    },
  },
  // Visibilité d'un projet
  visibility: {
    public: {
      label: "Public",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    },
    private: {
      label: "Privé",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    },
      // Statut d'une invitation ou d'une demande d'adhésion
  adhesion: {
    pending: {
      label: "En attente",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    },
    accepted: {
      label: "Acceptée",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    },
    rejected: {
      label: "Refusée",
      className:
        "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    },
  },

  },
};

const fallbackClass =
  "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200";

export default function Badge({ kind, value }) {
  const entry = badges[kind]?.[value];

  if (entry === undefined) {
    return <span className={fallbackClass}>{value}</span>;
  }
  return <span className={entry.className}>{entry.label}</span>;
}