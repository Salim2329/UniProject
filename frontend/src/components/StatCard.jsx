import { panelClass } from "../styles.js";

const tones = {
  default: "mt-1 text-3xl font-bold",
  info: "mt-1 text-3xl font-bold text-blue-600 dark:text-blue-400",
  success: "mt-1 text-3xl font-bold text-green-600 dark:text-green-400",
  warning: "mt-1 text-3xl font-bold text-amber-600 dark:text-amber-400",
  danger: "mt-1 text-3xl font-bold text-red-600 dark:text-red-400",
};

export default function StatCard({ label, value, tone = "default" }) {
  return (
    <div className={panelClass}>
      <p className="text-sm">{label}</p>
      <p className={tones[tone] ?? tones.default}>{value}</p>
    </div>
  );
}