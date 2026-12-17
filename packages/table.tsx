"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { Fragment, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { useTableColumns } from "./table-columns.js";
import { FlowCheckbox } from "./checkbox.js";
import { useFlow } from "./provider.js";
import { FlowPagination, pageWindow, type Pagination } from "./pagination.js";
import { changeSubset } from "./filters.js";

export type FlowColumn<T> = {
  id: string;
  title: string;
  cell: (row: T) => ReactNode;
  compare?: (a: T, b: T) => number;
  numeric?: boolean;
  width?: number;
};

export function FlowTable<T>({ label, rows, rowKey, columns, selection, pagination,
  compact = false, empty = "暂无数据", flowing = true, onColumnsChange, detail }: {
  label: string;
  rows: readonly T[];
  rowKey: (row: T) => string;
  columns: readonly FlowColumn<T>[];
  flowing?: boolean;
  onColumnsChange?: (columns: FlowColumn<T>[]) => void;
  detail?: {
    id: string | null;
    onChange: (id: string | null) => void;
    label: (row: T) => string;
    render: (row: T) => ReactNode;
  };
  pagination?: Pagination;
  compact?: boolean;
  selection?: {
    ids: readonly string[];
    label: (row: T) => string;
    selectAll?: boolean;
    track?: boolean;
    disabled?: (row: T) => boolean;
    onChange: (ids: string[]) => void;
  };
  empty?: ReactNode;
}) {
  const { reduced, transition } = useFlow();
  const editor = useTableColumns(columns, onColumnsChange);
  const prefix = useId();
  const span = columns.length + Number(!!selection) + Number(!!detail);
  const y = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);
  const preview = useRef<HTMLDivElement>(null);
  function clearPreview() {
    preview.current?.style.removeProperty("width");
    animate(opacity, 0, { duration: reduced ? 0 : .12 });
  }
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
  const track = selection?.track;
  const lead = track && "stiffness" in transition
    ? { ...transition, stiffness: transition.stiffness * 1.35, damping: transition.damping * 1.16 }
    : transition;
  return <>
  <FlowScrollbar><div className="fk-table" data-compact={compact} data-selectable={!!selection} data-track={track}
    data-flowing={flowing} data-editable={!!onColumnsChange} data-moving={editor.moving}
    onKeyDown={e => {
      clearPreview();
      if (e.key === "Escape" && !e.defaultPrevented && detail?.id != null && !editor.dragging) {
        e.stopPropagation();
        e.currentTarget.querySelector<HTMLButtonElement>(".fk-detail-toggle button[aria-expanded=true]")?.focus();
        detail.onChange(null);
      }
    }} onPointerCancel={clearPreview}>
    {flowing && <motion.div ref={preview} className="fk-row-preview" aria-hidden style={{ y, height, opacity }} />}
    <table aria-label={label} style={{ width: editor.widths.every(Boolean) ? "auto" : undefined }}>
      <thead><tr>
        {selection && <th scope="col" aria-label="选择">
          {selection.selectAll && <FlowCheckbox hideLabel label="全选本页" disabled={!eligible.length}
            indeterminate={count > 0 && count < eligible.length}
            checked={count > 0 && count === eligible.length}
            onChange={next => selection.onChange(changeSubset(selection.ids, eligible, next))} />}
        </th>}
        {detail && <th scope="col" aria-label="详情" className="fk-detail-toggle" />}
        {columns.map((column, i) => {
          const active = sort?.id === column.id && column.compare;
          const width = editor.widths[i];
          return <th scope="col" key={column.id} data-number={column.numeric}
            style={{ ...editor.style(i), width, minWidth: width }}
            aria-sort={active ? sort.descending ? "descending" : "ascending" : undefined}>
            {onColumnsChange && editor.handle(i, false)}
            {column.compare ? (
              <button type="button" className="fk-table-sort" onClick={() => {
                setSort({ id: column.id, descending: sort?.id === column.id && !sort.descending });
                if (pagination && pagination.page !== 1) pagination.onChange(1);
              }}>
                {column.title}
                <motion.span aria-hidden initial={false} transition={transition}
                  animate={{ rotate: active && sort.descending ? 180 : 0 }}>
                  <svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d={active ? "M2 6L6 2L10 6M6 2V12" : "M3 5L6 2L9 5M3 9L6 12L9 9"} />
                  </svg>
                </motion.span>
              </button>
            ) : column.title}
            {onColumnsChange && editor.handle(i, true)}
          </th>;
        })}
      </tr></thead>
      <tbody onPointerLeave={clearPreview}>
        {visible.map(row => {
          const id = rowKey(row);
          const checked = selected.has(id);
          const open = detail?.id === id;
          const panel = detail ? `${prefix}-${encodeURIComponent(id)}` : undefined;
          return <Fragment key={id}>
          <motion.tr layout={reduced || !flowing ? false : "position"}
            onPointerEnter={e => {
              if (!flowing || editor.dragging || e.pointerType !== "mouse") return;
              const row = e.currentTarget;
              const top = row.offsetTop, h = row.offsetHeight;
              preview.current!.style.width = `${row.offsetWidth}px`;
              const snap = reduced || !opacity.get();
              if (snap) { y.jump(top); height.jump(h); }
              else { animate(y, top, lead); animate(height, h, lead); }
              animate(opacity, 1, { duration: reduced ? 0 : .1 });
            }}
            transition={checked ? lead : transition} data-selected={checked}>
            {selection && <td>
              {track && <motion.i className="fk-row-mark" aria-hidden initial={false}
                animate={{ scaleY: checked ? 1 : 0, opacity: checked ? 1 : 0 }} transition={lead} />}
              <FlowCheckbox hideLabel label={selection.label(row)} checked={checked} disabled={selection.disabled?.(row)}
                onChange={() => selection.onChange(checked
                  ? selection.ids.filter(key => key !== id) : [...selection.ids, id])} />
            </td>}
            {detail && <td className="fk-detail-toggle">
              <button type="button" aria-label={detail.label(row)} aria-expanded={open} aria-controls={panel}
                onClick={() => { clearPreview(); detail.onChange(open ? null : id); }}>
                <motion.span aria-hidden initial={false} animate={{ rotate: open ? 90 : 0 }} transition={transition}>›</motion.span>
              </button>
            </td>}
            {columns.map((col, i) => <td key={col.id} data-column={col.id} style={editor.style(i)}
              data-number={col.numeric}>{col.cell(row)}</td>)}
          </motion.tr>
          {detail && <motion.tr layout={reduced || !flowing ? false : "position"}
            transition={checked ? lead : transition} aria-hidden={!open} onPointerEnter={clearPreview}>
            <td colSpan={span} className="fk-table-detail">
              <motion.div id={panel} inert={!open} initial={false} style={{ overflow: "hidden" }}
                animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} transition={transition}>
                <div>{detail.render(row)}</div>
              </motion.div>
            </td>
          </motion.tr>}
          </Fragment>;
        })}
        {!ordered.length && <tr>
          <td colSpan={span}>{empty}</td>
        </tr>}
      </tbody>
    </table>
  </div></FlowScrollbar>
  {pagination && <FlowPagination {...pagination} total={ordered.length} label={`${label}分页`} />}
  </>;
}
