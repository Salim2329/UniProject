import { pageClass } from "../styles.js";

export default function Loading({ message = "Chargement…" }) {
  return (
    <div className={pageClass}>
      <p>{message}</p>
    </div>
  );
}