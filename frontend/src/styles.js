// Classes partagées, écrites en entier (jamais concaténées)

// Structure générale
export const layoutClass =
  "flex min-h-screen flex-col bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100";

// Page dont le contenu est une carte centrée (connexion, inscription, 404...)
export const pageClass = "flex flex-1 items-center justify-center p-4";

// Page de contenu large (accueil, listes, tableaux de bord...)
export const contentClass = "mx-auto w-full max-w-5xl flex-1 p-4";

// Cartes et textes
export const cardClass =
  "w-full max-w-md rounded-xl bg-white p-6 shadow-lg dark:bg-slate-800";

export const featureCardClass = "rounded-xl bg-white p-5 shadow dark:bg-slate-800";

export const titleClass = "text-2xl font-bold mb-2";

export const errorClass = "text-red-600 dark:text-red-400";

export const linkClass =
  "text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300";

// Boutons
export const buttonClass =
  "mt-4 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50";

export const primaryLinkClass =
  "rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700";

export const secondaryLinkClass =
  "rounded-lg border border-slate-300 px-5 py-2.5 font-medium hover:bg-slate-200 dark:border-slate-600 dark:hover:bg-slate-700";

// Formulaires
export const labelClass = "mb-1 block text-sm font-medium";

export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:[color-scheme:dark]";

export const inputErrorClass =
  "w-full rounded-lg border border-red-500 bg-white px-3 py-2 text-slate-900 focus:border-red-500 focus:outline-none dark:bg-slate-700 dark:text-slate-100 dark:[color-scheme:dark]";

export const fieldErrorClass = "mt-1 text-sm text-red-600 dark:text-red-400";

export const serverErrorClass = "mt-2 text-sm text-red-600 dark:text-red-400";

export const submitClass =
  "mt-2 w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50";

// Barre de navigation
export const navClass =
  "border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800";

export const brandClass = "mr-4 text-lg font-bold text-blue-600 dark:text-blue-400";

export const navLinkClass =
  "rounded px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700";

export const navLinkActiveClass =
  "rounded bg-slate-200 px-3 py-2 text-sm font-semibold dark:bg-slate-700";

export const themeButtonClass =
  "rounded-lg border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700";

export const logoutButtonClass =
  "rounded-lg bg-slate-800 px-3 py-1 text-sm text-white hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300";

export const badgeClass =
  "rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900 dark:text-amber-200";
// Tableau de bord et listes
export const panelClass = "rounded-xl bg-white p-5 shadow dark:bg-slate-800";

export const mutedClass = "text-sm text-slate-500 dark:text-slate-400";

export const progressTrackClass =
  "h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700";

export const progressBarClass = "h-full rounded-full bg-blue-600 dark:bg-blue-500";

export const outlineButtonClass =
  "rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-200 dark:border-slate-600 dark:hover:bg-slate-700";

// Projets
export const projectCardClass =
  "flex flex-col rounded-xl bg-white p-5 shadow dark:bg-slate-800";

export const filterButtonClass =
  "rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-200 dark:border-slate-600 dark:hover:bg-slate-700";

export const filterButtonActiveClass =
  "rounded-lg border border-blue-600 bg-blue-600 px-3 py-1.5 text-sm text-white";

// Boutons d'action et messages
export const primaryButtonClass =
  "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";

export const dangerButtonClass =
  "rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50";

export const successClass = "text-sm text-green-700 dark:text-green-400";

// Tâches
export const overdueClass =
  "inline-block rounded px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";

export const smallSelectClass =
  "rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100";

export const subPanelClass =
  "mb-4 rounded-lg border border-slate-200 p-4 dark:border-slate-700";

export const smallButtonClass =
  "rounded-lg border border-slate-300 px-3 py-1 text-sm hover:bg-slate-200 disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-700";

export const smallDangerButtonClass =
  "rounded-lg bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50";
export const smallPrimaryButtonClass =
  "rounded-lg bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";
// Tableaux
export const tableWrapClass = "overflow-x-auto";

export const tableClass = "w-full text-left text-sm";

export const thClass =
  "border-b border-slate-200 px-3 py-2 font-semibold dark:border-slate-700";

export const tdClass =
  "border-b border-slate-100 px-3 py-2 align-top dark:border-slate-700";

export const supervisorSelectClass =
  "max-w-56 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100";
  