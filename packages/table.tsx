"use client";
import { useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";
import { FlowPagination, pageWindow, type Pagination } from "./pagination.js";

export type FlowColumn<T> = {
  id: string;
  title: string;
  cell: (row: T) => ReactNode;
  compare?: (a: T, b: T) => number;
  numeric?: boolean;
};

export function FlowTable<T>({ label, rows, rowKey, columns, selection, pagination,
  compact = false, empty = "暂无数据" }: {
  label: string;
  rows: readonly T[];
  rowKey: (row: T) => string;
  columns: readonly FlowColumn<T>[];
  pagination?: Pagination;
  compact?: boolean;
  selection?: {
    ids: readonly string[];
    label: (row: T) => string;
    selectAll?: boolean;
    disabled?: (row: T) => boolean;
    onChange: (ids: string[]) => void;
  };
  empty?: ReactNode;
}) {
  const { reduced, transition } = useFlow();
  const [sort, setSort] = useState<{ id: string; descending: boolean } | null>(null);
  const compare = columns.find(c => c.id === sort?.id)?.compare;
  const ordered = useMemo(() => compare
    ? [...rows].sort((a, b) => sort?.descending ? compare(b, a) : compare(a, b))
    : rows, [rows, compare, sort]);
  const start = pagination ? pageWindow(ordered.length, pagination.page, pagination.pageSize).start : 0;
  const visible = pagination ? ordered.slice(start, start + pagination.pageSize) : ordered;
  const selected = new Set(selection?.ids);
  const eligible = selection?.selectAll ? visible.filter(row => !selection.disabled?.(row)).map(rowKey) : [];
  const count = eligible.filter(id => selected.has(id)).length;
  return <>
  <div className="fk-table" data-compact={compact}>
    <table aria-label={label}>
      <thead><tr>
        {selection && <th scope="col" aria-label="选择">
          {selection.selectAll && <input type="checkbox" aria-label="全选本页" disabled={!eligible.length}
            ref={el => { if (el) el.indeterminate = count > 0 && count < eligible.length; }}
            checked={count > 0 && count === eligible.length}
            onChange={e => {
              for (const id of eligible) {
                if (e.currentTarget.checked) selected.add(id);
                else selected.delete(id);
              }
              selection.onChange([...selected]);
            }} />}
        </th>}
        {columns.map(column => {
          const active = sort?.id === column.id && column.compare;
          return <th scope="col" key={column.id} data-number={column.numeric}
            aria-sort={active ? sort.descending ? "descending" : "ascending" : undefined}>
            {column.compare ? (
              <button type="button" onClick={() => {
                setSort({ id: column.id, descending: sort?.id === column.id && !sort.descending });
                if (pagination && pagination.page !== 1) pagination.onChange(1);
              }}>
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
        {visible.map(row => {
          const id = rowKey(row);
          const checked = selected.has(id);
          return <motion.tr key={id} layout={reduced ? false : "position"}
            transition={transition} data-selected={checked}>
            {selection && <td>
              <input type="checkbox" aria-label={selection.label(row)} checked={checked} disabled={selection.disabled?.(row)}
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
  </div>
  {pagination && <FlowPagination {...pagination} total={ordered.length} label={`${label}分页`} />}
  </>;
}
