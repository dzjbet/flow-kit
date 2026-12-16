"use client";
import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

export type FlowColumn<T> = {
  id: string;
  title: string;
  cell: (row: T) => ReactNode;
  compare?: (a: T, b: T) => number;
  numeric?: boolean;
};

export function FlowTable<T>({ label, rows, rowKey, columns, selection, empty = "暂无数据" }: {
  label: string;
  rows: readonly T[];
  rowKey: (row: T) => string;
  columns: readonly FlowColumn<T>[];
  selection?: {
    ids: readonly string[];
    label: (row: T) => string;
    onChange: (ids: string[]) => void;
  };
  empty?: ReactNode;
}) {
  const { reduced, transition } = useFlow();
  const [sort, setSort] = useState<{ id: string; descending: boolean } | null>(null);
  const compare = columns.find(c => c.id === sort?.id)?.compare;
  const ordered = compare
    ? [...rows].sort((a, b) => sort?.descending ? compare(b, a) : compare(a, b))
    : rows;
  const selected = new Set(selection?.ids);
  return <div className="fk-table">
    <table aria-label={label}>
      <thead><tr>
        {selection && <th scope="col" aria-label="选择" />}
        {columns.map(column => {
          const active = sort?.id === column.id && column.compare;
          return <th scope="col" key={column.id} data-number={column.numeric}
            aria-sort={active ? sort.descending ? "descending" : "ascending" : undefined}>
            {column.compare ? (
              <button type="button" onClick={() => setSort({
                id: column.id, descending: sort?.id === column.id && !sort.descending,
              })}>
                {column.title}
                <motion.span aria-hidden initial={false} transition={transition}
                  animate={{ rotate: active && sort.descending ? 180 : 0 }}>
                  {active ? "↑" : "↕"}
                </motion.span>
              </button>
            ) : column.title}
          </th>;
        })}
      </tr></thead>
      <tbody>
        {ordered.map(row => {
          const id = rowKey(row);
          const checked = selected.has(id);
          return <motion.tr key={id} layout={reduced ? false : "position"}
            transition={transition} data-selected={checked}>
            {selection && <td>
              <input type="checkbox" aria-label={selection.label(row)} checked={checked}
                onChange={() => selection.onChange(checked
                  ? selection.ids.filter(key => key !== id) : [...selection.ids, id])} />
            </td>}
            {columns.map(col => <td key={col.id} data-number={col.numeric}>{col.cell(row)}</td>)}
          </motion.tr>;
        })}
        {!ordered.length && <tr>
          <td colSpan={columns.length + Number(!!selection)}>{empty}</td>
        </tr>}
      </tbody>
    </table>
  </div>;
}
