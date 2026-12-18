"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { moveItem } from "./motion.js";
import { useFlow, type FlowSize } from "./provider.js";

export type Widget = { id: string; title: string; wide?: boolean };
type Drag = {
  pointer: number;
  from: number;
  to: number;
  startX: number;
  startY: number;
  boxes: DOMRect[];
  bounds: DOMRect;
  source: readonly Widget[];
};

/** Short, two-column dashboards. The host owns the draft and any persistence. */
export function FlowDashboard<T extends Widget>({ items, editing, onChange, render, size }: {
  size?: FlowSize;
  items: readonly T[];
  editing: boolean;
  onChange: (items: T[]) => void;
  render: (item: T) => ReactNode;
}) {
  const { reduced, transition, en, size: inherited } = useFlow("FlowDashboard");
  const controlSize = size ?? inherited;
  const root = useRef<HTMLDivElement>(null);
  const [gesture, setDrag] = useState<Drag | null>(null);
  const drag = editing && gesture?.source === items ? gesture : null;
  useLayoutEffect(() => setDrag(null), [items, editing, controlSize]);
  useLayoutEffect(() => {
    if (!drag) return;
    // A wide tile can create another row and shift a centered grid under the pointer.
    const grid = root.current!;
    const bounds = grid.getBoundingClientRect();
    const box = drag.boxes[drag.from];
    grid.style.setProperty("--fk-origin", `${box.top - bounds.top}px auto auto ${box.left - bounds.left}px`);
  }, [drag]);
  useEffect(() => {
    if (!drag) return;
    const node = root.current!;
    const cancel = () => setDrag(null);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") cancel(); };
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", cancel);
    window.addEventListener("scroll", cancel, true);
    return () => {
      node.style.removeProperty("--fk-offset");
      node.style.removeProperty("--fk-origin");
      window.removeEventListener("blur", cancel);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", cancel);
      window.removeEventListener("scroll", cancel, true);
    };
  }, [drag?.pointer]);
  function destination(g: Drag, x: number, y: number) {
    const b = g.bounds;
    if (x < b.left || x > b.right || y < b.top || y > b.bottom) return g.from;
    const hit = g.boxes.findIndex(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
    return hit < 0 ? g.to : hit;
  }
  function commit(from: number, to: number) {
    if (from !== to && to >= 0 && to < items.length) onChange(moveItem(items, from, to));
  }
  return <div ref={root} className="fk-dashboard" data-flow-size={controlSize} role="list">
    {drag && <motion.div aria-hidden className="fk-widget-slot" data-wide={items[drag.from].wide}
      layout={!reduced} transition={transition}
      style={{ order: drag.to, minHeight: drag.boxes[drag.from].height }} />}
    {items.map((item, i) => {
      const moving = drag?.from === i;
      const box = moving ? drag.boxes[i] : null;
      let order = i;
      if (drag && !moving) {
        if (i > drag.from && i <= drag.to) order--;
        if (i < drag.from && i >= drag.to) order++;
      }
      return <motion.div key={item.id} className="fk-widget" role="listitem"
        data-wide={item.wide} data-moving={moving} layout={moving || reduced ? false : "position"}
        transition={transition} style={moving && box ? {
          position: "absolute", zIndex: 2, width: box.width, height: box.height,
          gridColumn: "auto", inset: "var(--fk-origin)",
        } : { order }}>
        <div className="fk-widget-title">
          {editing ? <>
            <button type="button" aria-label={`${en ? "Move" : "移动"} ${item.title}`}
              onPointerDown={e => {
                if (!e.isPrimary || e.button !== 0 || drag) return;
                const node = root.current!;
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag({
                  pointer: e.pointerId, startX: e.clientX, startY: e.clientY, from: i, to: i,
                  boxes: Array.from(node.children, el => el.getBoundingClientRect()),
                  bounds: node.getBoundingClientRect(), source: items,
                });
              }}
              onPointerMove={e => {
                if (!moving || e.pointerId !== drag.pointer) return;
                root.current!.style.setProperty("--fk-offset", `${e.clientX - drag.startX}px ${e.clientY - drag.startY}px`);
                const to = destination(drag, e.clientX, e.clientY);
                if (to !== drag.to) setDrag({ ...drag, to });
              }}
              onPointerUp={e => {
                if (!moving || e.pointerId !== drag.pointer) return;
                setDrag(null);
                commit(i, destination(drag, e.clientX, e.clientY));
              }}
              onLostPointerCapture={e => { if (drag?.pointer === e.pointerId) setDrag(null); }}
              onKeyDown={e => {
                if (drag || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
                e.preventDefault();
                commit(i, i + (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1));
              }}>⠿ {item.title}</button>
            <button type="button" disabled={!!drag} aria-label={`${en ? item.wide ? "Narrow" : "Widen" : item.wide ? "缩窄" : "加宽"} ${item.title}`}
              onClick={() => onChange(items.map(row => row === item ? { ...row, wide: !row.wide } : row))}>
              {item.wide ? "↤" : "↔"}
            </button>
          </> : item.title}
        </div>
        <div inert={editing}>{render(item)}</div>
      </motion.div>;
    })}
  </div>;
}
