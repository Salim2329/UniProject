import cx from "../../lib/cx.js";

export function Table({ className, children }) {
  return (
    <div className={cx("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function THead({ children }) {
  return (
    <thead className="border-b border-line bg-surface-muted/60 text-xs text-fg-muted">
      <tr>{children}</tr>
    </thead>
  );
}

export function TH({ className, children }) {
  return (
    <th scope="col" className={cx("px-4 py-2.5 font-medium whitespace-nowrap", className)}>
      {children}
    </th>
  );
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-line">{children}</tbody>;
}

export function TR({ className, children }) {
  return <tr className={cx("hover:bg-surface-muted/40", className)}>{children}</tr>;
}

export function TD({ className, children }) {
  return <td className={cx("px-4 py-3 align-middle", className)}>{children}</td>;
}
