// Les échéances sont des dates (minuit UTC) : on les affiche en UTC
export const formatDate = (iso) => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (isNaN(date)) return "—";
  return date.toLocaleDateString("fr-FR", { timeZone: "UTC" });
};