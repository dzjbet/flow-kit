import { useEffect, useState, type PointerEvent } from "react";
import { moveItem } from "./motion.js";
import type { FlowColumn } from "./table.js";
import { useFlowSettings } from "./provider.js";

type Gesture = {
  pointer: number;
  from: number;
  start: number;
  resize: boolean;
  boxes: DOMRect[];
  bounds: DOMRect;
  dx: number;
  to: number;
};

// Column editing is for short tables. Measure once, then preview against the original slots.
export function useTableColumns<T>(columns: readonly FlowColumn<T>[], change?: (next: FlowColumn<T>[]) => void) {
  const en = useFlowSettings().locale === "en-US";
  const [drag, setDrag] = useState<Gesture | null>(null);
  useEffect(() => {
    if (!drag) return;
    const cancel = () => setDrag(null);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") cancel(); };
    window.addEventListener("keydown", key);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    window.addEventListener("scroll", cancel, true);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
      window.removeEventListener("scroll", cancel, true);
    };
  }, [drag?.pointer]);
  useEffect(() => setDrag(null), [columns, !!change]);

  function width(index: number, value?: number) {
    change?.(columns.map((col, i) => i === index ? { ...col, width: value } : col));
  }
  function preview(g: Gesture, e: PointerEvent) {
    const { clientX: x, clientY: y } = e;
    const dx = x - g.start;
    const outside = y < g.bounds.top || y > g.bounds.bottom || x < g.bounds.left || x > g.bounds.right;
    const to = g.boxes.findIndex(b => x >= b.left && x < b.right);
    return { ...g, dx, to: outside || to < 0 ? g.from : to };
  }
  function style(i: number) {
    if (!drag || drag.resize) return;
    const { from, to, dx, boxes } = drag;
    const shift = i === from ? dx : i > from && i <= to ? -boxes[from].width
      : i < from && i >= to ? boxes[from].width : 0;
    return { transform: `translateX(${shift}px)`, zIndex: i === from ? 2 : 1,
      transition: i === from ? "none" : undefined };
  }
  const widths = columns.map((column, i) => drag?.resize && drag.from === i
    ? Math.max(64, drag.boxes[i].width + drag.dx) : column.width);
  function handle(i: number, resize: boolean) {
    const title = columns[i].title;
    return <button type="button" className={resize ? "fk-column-size" : "fk-column-grip"}
      aria-label={en ? `${resize ? "Resize" : "Move"} ${title} column` : resize ? `调整${title}列宽` : `移动${title}列`}
      title={en ? resize ? "Drag or use arrow keys to resize; double-click or Home to fit" : "Drag or use arrow keys to move" :
        resize ? "拖动或按左右键调整，双击或 Home 自适应" : "拖动或按左右键移动"}
      onDoubleClick={resize ? () => width(i) : undefined}
      onKeyDown={e => {
        if (drag) return;
        if (resize && e.key === "Home") { e.preventDefault(); width(i); return; }
        const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
        if (!step) return;
        e.preventDefault();
        if (resize) width(i, Math.max(64, e.currentTarget.parentElement!.offsetWidth + step * 12));
        else if (columns[i + step]) change?.(moveItem(columns, i, i + step));
      }}
      onPointerDown={e => {
        if (drag || !e.isPrimary || e.button !== 0) return;
        const row = e.currentTarget.closest("tr")!;
        const boxes = Array.from(row.cells).slice(-columns.length).map(c => c.getBoundingClientRect());
        e.currentTarget.setPointerCapture(e.pointerId);
        setDrag({ pointer: e.pointerId, from: i, start: e.clientX, resize, boxes,
          bounds: row.closest("table")!.getBoundingClientRect(), dx: 0, to: i });
      }}
      onPointerMove={e => {
        if (drag?.pointer === e.pointerId) setDrag(preview(drag, e));
      }}
      onPointerUp={e => {
        if (drag?.pointer !== e.pointerId) return;
        const { from, to, dx, boxes } = preview(drag, e);
        setDrag(null);
        if (resize && dx) width(i, Math.max(64, boxes[i].width + dx));
        else if (!resize && from !== to) change?.(moveItem(columns, from, to));
      }}
      onLostPointerCapture={e => { if (drag?.pointer === e.pointerId) setDrag(null); }}
    >{resize ? null : "⠿"}</button>;
  }
  return { handle, style, widths, dragging: !!drag, moving: !!drag && !drag.resize };
}
