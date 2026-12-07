import cx from "../../lib/cx.js";

const sizes = { sm: "size-6 text-2xs", md: "size-8 text-xs", lg: "size-12 text-base" };

const PALETTE = [
  "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
  "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
  "bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200",
];

const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

const colorFor = (name = "") => {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
};

export default function Avatar({ name, size = "md", className }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        sizes[size],
        colorFor(name),
        className
      )}
    >
      {initials(name) || "?"}
    </span>
  );
}

export function UserLabel({ user, detail, size = "sm" }) {
  if (!user) return <span className="text-fg-subtle">Non assignée</span>;
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Avatar name={user.nom} size={size} />
      <span className="min-w-0">
        <span className="block truncate text-fg">{user.nom}</span>
        {detail && <span className="block truncate text-xs text-fg-muted">{detail}</span>}
      </span>
    </span>
  );
}
