import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";

export interface DataTableColumn<Row> {
  key: string;
  header: ReactNode;
  /** Right-aligned with tabular figures (amounts). */
  numeric?: boolean;
  render?: (row: Row) => ReactNode;
}

export interface DataTableProps<Row> extends HTMLAttributes<HTMLTableElement> {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Keys of selected rows. */
  selected?: string[];
  caption?: ReactNode;
}

/** Back-office lists (students, transactions, reports). Put data-density="compact" on the back-office root. */
export function DataTable<Row extends Record<string, unknown>>({ columns, rows, rowKey, selected = [], caption, className, ...rest }: DataTableProps<Row>) {
  return (
    <table className={cx("m-table", className)} {...rest}>
      {caption ? <caption className="m-caption" style={{ textAlign: "left", paddingBottom: "var(--m-space-2)" }}>{caption}</caption> : null}
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} scope="col" className={c.numeric ? "m-num" : undefined}>{c.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const k = rowKey(r);
          return (
            <tr key={k} aria-selected={selected.includes(k) || undefined}>
              {columns.map((c) => (
                <td key={c.key} className={c.numeric ? "m-num" : undefined}>{c.render ? c.render(r) : String(r[c.key] ?? "")}</td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
