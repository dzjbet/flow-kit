"use client";
import { useMemo, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { usePreview } from "./preview.js";
import { useFlow } from "./provider.js";

export type FlowLane = { id: string; label: string; cards: string[] };
type Slot = { col: number; row: number };
const pitch = 58;
const header = 40;
function positions(lanes: readonly FlowLane[]) {
  const slots = new Map<string, Slot>();
  lanes.forEach((lane, col) => lane.cards.forEach((id, row) => slots.set(id, { col, row })));
  return slots;
}

/** Fixed rows, stable card nodes even when a column changes. */
export function FlowKanban({ lanes, label, onChange, renderCard }: {
  lanes: readonly FlowLane[]; label: string; onChange: (next: FlowLane[]) => void;
  renderCard: (id: string) => ReactNode;
}) {
  const board = useRef<HTMLDivElement>(null);
  const { reduced, transition } = useFlow("FlowKanban");
  const slots = useMemo(() => positions(lanes), [lanes]);
  const source = useMemo(() => JSON.stringify(lanes), [lanes]);
  function move(id: string, to: Slot) {
    const from = slots.get(id)!;
    const next = lanes.map(lane => ({ ...lane, cards: lane.cards.slice() }));
    next[from.col].cards.splice(from.row, 1);
    next[to.col].cards.splice(to.row, 0, id);
    return next;
  }
  function commit(id: string, to: Slot | null) {
    const from = slots.get(id);
    if (from && to && (from.col !== to.col || from.row !== to.row)) onChange(move(id, to));
  }
  const { start, preview, events } = usePreview<{ id: string; to: Slot | null; x: number; y: number }>(
    source, ({ id, to }) => commit(id, to));
  const active = preview?.id;
  const targetCol = preview?.to?.col;
  const targetRow = preview?.to?.row;
  // Pointer pixels change more often than the insertion slot.
  const layout = useMemo(() => {
    if (active === undefined || targetCol === undefined || targetRow === undefined || !slots.has(active)) return slots;
    return positions(move(active, { col: targetCol, row: targetRow }));
  }, [slots, active, targetCol, targetRow]);
  const width = 100 / lanes.length;
  const height = header + pitch * (1 + Math.max(0, ...lanes.map(lane => lane.cards.length)));
  return <div role="group" aria-label={label} className="fk-board" ref={board} style={{ height }}>
    {lanes.map(lane => <div key={lane.id} className="fk-lane" style={{ width: `${width}%` }}>{lane.label}</div>)}
    {/* Reordering DOM nodes during a drag can release pointer capture. */}
    {Array.from(slots, ([id, from]) => {
      const { col, row } = layout.get(id)!;
      const held = preview?.id === id;
      return <motion.button key={`card:${id}`} type="button" initial={false}
        aria-description={`${lanes[from.col].label}，第 ${from.row + 1} 项。方向键移动，Esc 取消拖动`}
        style={{ width: `calc(${width}% - 8px)`, zIndex: held ? 2 : 1 }}
        data-held={held} animate={{
          left: `${(held ? from.col : col) * width}%`, top: header + (held ? from.row : row) * pitch,
          x: held ? preview.x : 0, y: held ? preview.y : 0, scale: held && !reduced ? 1.035 : 1,
        }} transition={held ? { duration: 0 } : transition}
        {...events} onPointerDown={e => {
          if (preview || !e.isPrimary || e.button !== 0) return;
          const box = board.current!.getBoundingClientRect();
          const cell = box.width / lanes.length;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX, y = e.clientY;
          const dx = rect.left - box.left - from.col * cell - 4;
          const dy = rect.top - box.top - header - from.row * pitch;
          start(e, p => {
            if (p.clientX === x && p.clientY === y) return { id, to: from, x: dx, y: dy };
            const col = Math.floor((p.clientX - box.left) / cell);
            const valid = lanes[col] && p.clientY >= box.top && p.clientY < box.bottom;
            const last = valid ? lanes[col].cards.length - Number(from.col === col) : 0;
            const row = Math.max(0, Math.min(last, Math.round((p.clientY - box.top - header - (y - rect.top)) / pitch)));
            return { id, to: valid ? { col, row } : null, x: dx + p.clientX - x, y: dy + p.clientY - y };
          });
        }} onKeyDown={e => {
          if (preview) return;
          let { col, row } = from;
          if (e.key === "ArrowLeft") col--;
          else if (e.key === "ArrowRight") col++;
          else if (e.key === "ArrowDown") row++;
          else if (e.key === "ArrowUp") row--;
          else return;
          e.preventDefault();
          if (lanes[col] && row >= 0) commit(id, { col, row: Math.min(row, lanes[col].cards.length - Number(from.col === col)) });
        }}>{renderCard(id)}</motion.button>;
    })}
  </div>;
}
