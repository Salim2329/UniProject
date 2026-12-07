const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
};

export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

const DAY_MS = 86_400_000;

export const daysUntil = (value) => {
  if (!value) return null;
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return Math.round((new Date(value).getTime() - today.getTime()) / DAY_MS);
};

export const relativeDeadline = (value) => {
  const days = daysUntil(value);
  if (days === null) return "";
  if (days === 0) return "aujourd'hui";
  if (days === 1) return "demain";
  if (days === -1) return "hier";
  return days > 0 ? `dans ${days} jours` : `il y a ${-days} jours`;
};

export const plural = (count, singular, pluralForm = `${singular}s`) =>
  `${count} ${count > 1 ? pluralForm : singular}`;
