import cx from "../../lib/cx.js";

const tones = {
  neutral: "text-fg",
  danger: "text-danger",
  warning: "text-warning",
  success: "text-success",
};

export default function StatCard({ label, value, hint, tone = "neutral" }) {
  return (
    <div className="rounded-lg border border-line bg-surface px-4 py-3.5 shadow-card">
      <p className="text-xs font-medium text-fg-muted">{label}</p>
      <p className={cx("mt-1 text-2xl font-semibold tabular-nums", tones[tone])}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-fg-subtle">{hint}</p>}
    </div>
  );
}
