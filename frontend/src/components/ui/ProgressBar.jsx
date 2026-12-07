import cx from "../../lib/cx.js";

export default function ProgressBar({ value, label, className }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cx("h-1.5 w-full overflow-hidden rounded-full bg-surface-muted", className)}
    >
      <div
        className={cx("h-full rounded-full transition-[width]", clamped === 100 ? "bg-success" : "bg-accent")}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
