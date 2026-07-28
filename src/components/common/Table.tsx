import type { ReactNode } from "react";
import { cx } from "utils";

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  render: (row: T) => ReactNode;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  footer?: ReactNode;
  className?: string;
}

const Table = <T,>({ columns, data, rowKey, footer, className }: TableProps<T>) => (
  <div
    className={cx(
      "hidden overflow-hidden rounded-xl border border-border bg-surface md:block",
      className,
    )}
  >
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-ink-500 uppercase">
          {columns.map((column) => (
            <th
              key={column.key}
              className={cx("px-5 py-4", column.align === "right" && "text-right")}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr
            key={rowKey(row)}
            className="border-b border-border last:border-none hover:bg-muted-bg"
          >
            {columns.map((column) => (
              <td key={column.key} className="px-5 py-4">
                {column.render(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {footer && <div className="border-t border-border px-5 py-4">{footer}</div>}
  </div>
);

export default Table;
