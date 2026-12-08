// Les échéances sont des dates (minuit UTC) : on les affiche en UTC
export const formatDate = (iso) => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (isNaN(date)) return "—";
  return date.toLocaleDateString("fr-FR", { timeZone: "UTC" });
};
// Une tâche non terminée dont l'échéance est avant le début d'aujourd'hui (UTC)
export const isOverdue = (task) => {
  if (task.statut === "terminee" || !task.deadline) return false;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return new Date(task.deadline) < today;
};