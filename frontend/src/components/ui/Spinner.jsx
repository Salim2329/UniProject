import cx from "../../lib/cx.js";

const sizes = { sm: "size-4 border-2", md: "size-5 border-2", lg: "size-8 border-[3px]" };

export default function Spinner({ size = "md", className }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "inline-block animate-spin rounded-full border-current border-r-transparent",
        sizes[size],
        className
      )}
    />
  );
}

export function PageLoader({ label = "Chargement…" }) {
  return (
    <div role="status" className="flex min-h-48 flex-1 items-center justify-center gap-3 text-fg-muted">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}
