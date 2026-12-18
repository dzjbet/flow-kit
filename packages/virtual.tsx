"use client";
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";
import { FlowScrollbar } from "./scrollbar.js";

const pitches = { mini: 28, small: 34, medium: 44, large: 52 };

/** Fixed pitch, single selection. Keep the keyboard cursor separate from the accepted key. */
export function FlowVirtualList<T>({ items, itemKey, renderItem, label, value, onChange,
  pitch: explicitPitch, size, rows = 6 }: {
  /** Explicit pitch takes precedence over the size preset. */
  size?: FlowSize;
  items: readonly T[]; itemKey: (item: T) => string; renderItem: (item: T) => ReactNode;
  label: string; value: string | null; onChange: (id: string) => void; pitch?: number; rows?: number;
}) {
  const { transition, size: inherited } = useFlow();
  const controlSize = size ?? inherited;
  const pitch = explicitPitch ?? pitches[controlSize];
  if (![pitch, rows].every(n => Number.isSafeInteger(n) && n > 0)) throw new RangeError("Expected positive pitch and rows");
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [top, scroll] = useState(0);
  const previousPitch = useRef(pitch);
  useLayoutEffect(() => {
    if (previousPitch.current === pitch) return;
    previousPitch.current = pitch;
    if (root.current) root.current.scrollTop = top * pitch;
  }, [pitch, top]);
  const [cursor, point] = useState<number | null>(null);
  const first = Math.max(0, Math.min(top, items.length - rows) - 2);
  const visible = items.slice(first, first + rows + 5);
  const active = cursor !== null && cursor >= first && cursor < first + visible.length ? cursor : null;
  function reveal(i: number) {
    const el = root.current!;
    if (i * pitch < el.scrollTop) el.scrollTop = i * pitch;
    else if ((i + 1) * pitch > el.scrollTop + el.clientHeight) el.scrollTop = (i + 1 - rows) * pitch;
    scroll(Math.floor(el.scrollTop / pitch));
    point(i);
  }
  function reset() {
    if (items.length) reveal(Math.max(0, items.findIndex(item => itemKey(item) === value)));
  }
  return <FlowScrollbar size={controlSize}><div ref={root} className="fk-virtual" data-flow-size={controlSize} role="listbox" aria-label={label} tabIndex={0}
    aria-activedescendant={active === null ? undefined : `${id}-${active}`} style={{ height: rows * pitch }}
    onScroll={e => scroll(Math.floor(e.currentTarget.scrollTop / pitch))}
    onFocus={e => { if (e.currentTarget.matches(":focus-visible")) reset(); }}
    onBlur={() => point(null)} onPointerLeave={() => point(null)}
    onKeyDown={e => {
      if (!items.length) return;
      const at = active ?? Math.min(top, items.length - 1);
      const end = items.length - 1;
      const next = new Map([["Home", 0], ["End", end], ["ArrowDown", at + 1], ["ArrowUp", at - 1],
        ["PageDown", at + rows], ["PageUp", at - rows]]).get(e.key);
      if (next !== undefined) reveal(Math.max(0, Math.min(end, next)));
      else if (e.key === "Escape") reset();
      else if ((e.key === "Enter" || e.key === " ") && active !== null) onChange(itemKey(items[active]));
      else return;
      e.preventDefault();
    }}>
    <div style={{ height: pitch * items.length, position: "relative" }}>
      {active !== null && <motion.div initial={false} className="fk-selection" style={{ height: pitch }}
        animate={{ y: active * pitch }} transition={transition} />}
      {visible.map((item, j) => {
        const i = first + j, key = itemKey(item);
        return <div id={`${id}-${i}`} key={key} role="option" aria-selected={key === value}
          aria-posinset={i + 1} aria-setsize={items.length} style={{ height: pitch, top: i * pitch }}
          onPointerMove={e => { if (e.pointerType === "mouse") point(i); }}
          onClick={() => { point(i); onChange(key); }}>{renderItem(item)}{key === value && <b aria-hidden>✓</b>}</div>;
      })}
    </div>
  </div></FlowScrollbar>;
}
