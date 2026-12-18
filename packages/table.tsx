"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { Fragment, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { useTableColumns } from "./table-columns.js";
import { FlowCheckbox } from "./checkbox.js";
import { useFlow, type FlowSize } from "./provider.js";
import { FlowPagination, pageWindow, type Pagination } from "./pagination.js";
import { changeSubset } from "./filters.js";
import { FlowSkeleton } from "./skeleton.js";

export type FlowSort = { id: string; descending: boolean };

export type FlowColumn<T> = {
  id: string;
  title: string;
  cell: (row: T) => ReactNode;
  compare?: (a: T, b: T) => number;
  sortable?: boolean;
  numeric?: boolean;
  width?: number;
};

export function FlowTable<T>({ label, rows, rowKey, columns, selection, pagination, loading = false,
  sort: controlled, onSortChange,
  compact = false, size, empty, flowing = true, onColumnsChange, detail }: {
  size?: FlowSize;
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
  /** When total is supplied, rows already contain the requested page. */
  pagination?: Pagination & { total?: number };
  loading?: boolean;
  sort?: FlowSort | null;
  onSortChange?: (sort: FlowSort) => void;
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
  const { reduced, transition, en, size: inherited } = useFlow();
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
  const [localSort, setSort] = useState<FlowSort | null>(null);
  const remote = pagination?.total !== undefined;
  const sort = controlled === undefined ? localSort : controlled;
  const compare = remote ? undefined : columns.find(c => c.id === sort?.id)?.compare;
  const ordered = useMemo(() => compare
    ? [...rows].sort((a, b) => sort?.descending ? compare(b, a) : compare(a, b))
    : rows, [rows, compare, sort]);
  const start = pagination && !remote ? pageWindow(ordered.length, pagination.page, pagination.pageSize).start : 0;
  const visible = loading ? [] : pagination && !remote ? ordered.slice(start, start + pagination.pageSize) : ordered;
  const selected = new Set(selection?.ids);
  const eligible = selection?.selectAll ? visible.filter(row => !selection.disabled?.(row)).map(rowKey) : [];
  const count = eligible.filter(id => selected.has(id)).length;
  const track = selection?.track;
  const lead = track && "stiffness" in transition
    ? { ...transition, stiffness: transition.stiffness * 1.35, damping: transition.damping * 1.16 }
    : transition;
  return <>
  <FlowScrollbar size={size}><div className="fk-table" data-flow-size={size ?? inherited} data-compact={compact} data-selectable={!!selection} data-track={track}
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
    <table aria-label={label} aria-busy={loading} style={{ width: editor.widths.every(Boolean) ? "auto" : undefined }}>
      <thead><tr>
        {selection && <th scope="col" aria-label={en ? "Select" : "选择"}>
          {selection.selectAll && <FlowCheckbox size={size} hideLabel label={en ? "Select page" : "全选本页"} disabled={!eligible.length}
            indeterminate={count > 0 && count < eligible.length}
            checked={count > 0 && count === eligible.length}
            onChange={next => selection.onChange(changeSubset(selection.ids, eligible, next))} />}
        </th>}
        {detail && <th scope="col" aria-label={en ? "Details" : "详情"} className="fk-detail-toggle" />}
        {columns.map((column, i) => {
          const sortable = remote ? !!onSortChange && (column.sortable ?? !!column.compare) :
            !!column.compare || (!!column.sortable && !!onSortChange);
          const active = sort?.id === column.id && sortable;
          const width = editor.widths[i];
          return <th scope="col" key={column.id} data-number={column.numeric}
            style={{ ...editor.style(i), width, minWidth: width }}
            aria-sort={active ? sort.descending ? "descending" : "ascending" : undefined}>
            {onColumnsChange && editor.handle(i, false)}
            {sortable ? (
              <button type="button" className="fk-table-sort" disabled={loading || (controlled !== undefined && !onSortChange)} onClick={() => {
                const next = { id: column.id, descending: sort?.id === column.id && !sort.descending };
                if (controlled === undefined) setSort(next);
                onSortChange?.(next);
                // Remote hosts issue one request with both sort and page.
                if (!remote && pagination && pagination.page !== 1) pagination.onChange(1);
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
              <FlowCheckbox size={size} hideLabel label={selection.label(row)} checked={checked} disabled={selection.disabled?.(row)}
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
        {!visible.length && <tr>
          <td colSpan={span}>{loading ? <FlowSkeleton size={size} loading delay={0}>{null}</FlowSkeleton> :
            empty === undefined ? en ? "No data" : "暂无数据" : empty}</td>
        </tr>}
      </tbody>
    </table>
  </div></FlowScrollbar>
  {pagination && <FlowPagination {...pagination} size={pagination.size ?? size} disabled={loading} total={pagination.total ?? ordered.length} label={`${label}${en ? " pagination" : "分页"}`} />}
  </>;
}
