"use client";
import { useLayoutEffect, useMemo, type KeyboardEvent, type ReactNode } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { usePreview } from "./preview.js";
import { useFlow, useFlowSettings, type FlowSize } from "./provider.js";

export type FlowLane = { id: string; label: string; cards: string[] };
type Slot = { col: number; row: number };
type Drop = { id: string; to: Slot | null };
const geometry = {
  mini: { pitch: 40, header: 28 }, small: { pitch: 48, header: 32 },
  medium: { pitch: 58, header: 40 }, large: { pitch: 68, header: 48 },
};
function positions(lanes: readonly FlowLane[]) {
  const slots = new Map<string, Slot>();
  lanes.forEach((lane, col) => lane.cards.forEach((id, row) => slots.set(id, { col, row })));
  return slots;
}

/** Fixed rows, stable card nodes even when a column changes. */
export function FlowKanban({ lanes, label, onChange, renderCard, size }: {
  size?: FlowSize;
  lanes: readonly FlowLane[]; label: string; onChange: (next: FlowLane[]) => void;
  renderCard: (id: string) => ReactNode;
}) {
  const inherited = useFlowSettings().size;
  const controlSize = size ?? inherited;
  const { header, pitch } = geometry[controlSize];
  const slots = useMemo(() => positions(lanes), [lanes]);
  const source = useMemo(() => JSON.stringify([controlSize, lanes]), [lanes, controlSize]);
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
  const drag = usePreview<Drop>(source, ({ id, to }) => commit(id, to));
  const { preview } = drag;
  // A host refresh can remove the destination before the cancellation effect runs.
  const layout = preview?.to && lanes[preview.to.col] && slots.has(preview.id)
    ? positions(move(preview.id, preview.to)) : slots;
  const width = 100 / lanes.length;
  const height = header + pitch * (1 + Math.max(0, ...lanes.map(lane => lane.cards.length)));
  return <div role="group" aria-label={label} className="fk-board" data-flow-size={controlSize} style={{ height }}>
    {lanes.map(lane => <div key={lane.id} className="fk-lane" style={{ width: `${width}%` }}>{lane.label}</div>)}
    {/* Reordering DOM nodes during a drag can release pointer capture. */}
    {Array.from(slots, ([id, from]) => {
      return <Card key={`card:${id}`} id={id} lanes={lanes} from={from} slot={layout.get(id)!}
        size={controlSize} drag={drag} onKeyDown={e => {
          if (preview) return;
          let { col, row } = from;
          if (e.key === "ArrowLeft") col--;
          else if (e.key === "ArrowRight") col++;
          else if (e.key === "ArrowDown") row++;
          else if (e.key === "ArrowUp") row--;
          else return;
          e.preventDefault();
          if (lanes[col] && row >= 0) commit(id, { col, row: Math.min(row, lanes[col].cards.length - Number(from.col === col)) });
        }}>{renderCard(id)}</Card>;
    })}
  </div>;
}

function Card({ id, lanes, from, slot, drag, onKeyDown, children, size }: {
  size: FlowSize;
  id: string; lanes: readonly FlowLane[]; from: Slot; slot: Slot;
  drag: ReturnType<typeof usePreview<Drop>>;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void; children: ReactNode;
}) {
  const { reduced, transition, en } = useFlow("FlowKanban");
  const { header, pitch } = geometry[size];
  const x = useMotionValue(0), y = useMotionValue(0);
  const held = drag.preview?.id === id;
  const width = 100 / lanes.length;
  useLayoutEffect(() => {
    if (held) return;
    for (const offset of [x, y]) {
      if (reduced) offset.jump(0);
      else if (offset.get()) animate(offset, 0, transition);
    }
  }, [held, reduced, transition, x, y]);
  return <motion.button type="button" initial={false} onKeyDown={onKeyDown}
    aria-description={en ? `${lanes[from.col].label}, item ${from.row + 1}. Arrow keys move, Escape cancels dragging.` :
      `${lanes[from.col].label}，第 ${from.row + 1} 项。方向键移动，Esc 取消拖动`}
    style={{ width: `calc(${width}% - 8px)`, height: pitch - 8, zIndex: held ? 2 : 1, x, y }}
    data-held={held} animate={{
      left: `${(held ? from.col : slot.col) * width}%`, top: header + (held ? from.row : slot.row) * pitch,
      scale: held && !reduced ? 1.035 : 1,
    }} transition={held ? { duration: 0 } : transition}
    {...drag.events} onPointerDown={e => {
      if (drag.preview || !e.isPrimary || e.button !== 0) return;
      const box = e.currentTarget.parentElement!.getBoundingClientRect();
      const cell = box.width / lanes.length;
      const rect = e.currentTarget.getBoundingClientRect();
      const startX = e.clientX, startY = e.clientY;
      const dx = rect.left - box.left - from.col * cell - 4;
      const dy = rect.top - box.top - header - from.row * pitch;
      let drop: Drop = { id, to: from };
      drag.start(e, p => {
        const mx = p.clientX - startX, my = p.clientY - startY;
        x.jump(dx + mx);
        y.jump(dy + my);
        // Reuse the same preview until a neighbour actually has to move.
        const origin = mx === 0 && my === 0;
        const col = origin ? from.col : Math.floor((p.clientX - box.left) / cell);
        if (!origin && (!lanes[col] || p.clientY < box.top || p.clientY >= box.bottom)) {
          if (drop.to) drop = { id, to: null };
          return drop;
        }
        const last = lanes[col].cards.length - Number(from.col === col);
        const row = origin ? from.row : Math.max(0, Math.min(last, Math.round((rect.top + my - box.top - header) / pitch)));
        if (drop.to?.col !== col || drop.to.row !== row) drop = { id, to: { col, row } };
        return drop;
      });
    }}>{children}</motion.button>;
}
