export const PROJECT_STATUTS = {
  planifie: { label: "Planifié", tone: "neutral" },
  en_cours: { label: "En cours", tone: "accent" },
  termine: { label: "Terminé", tone: "success" },
};

export const VISIBILITIES = {
  public: { label: "Public", tone: "neutral" },
  private: { label: "Privé", tone: "neutral" },
};

export const TASK_STATUTS = {
  a_faire: { label: "À faire", tone: "neutral" },
  en_cours: { label: "En cours", tone: "accent" },
  terminee: { label: "Terminée", tone: "success" },
};

export const PRIORITES = {
  faible: { label: "Faible", tone: "neutral" },
  moyenne: { label: "Moyenne", tone: "warning" },
  elevee: { label: "Élevée", tone: "danger" },
};

export const MEMBERSHIP_STATUTS = {
  pending: { label: "En attente", tone: "warning" },
  accepted: { label: "Acceptée", tone: "success" },
  rejected: { label: "Refusée", tone: "danger" },
};

export const ROLES = {
  user: { label: "Utilisateur", tone: "neutral" },
  admin: { label: "Administrateur", tone: "accent" },
};

export const toOptions = (map) =>
  Object.entries(map).map(([value, { label }]) => ({ value, label }));
