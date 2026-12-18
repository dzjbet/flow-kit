"use client";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { moveItem } from "./motion.js";
import { usePreview } from "./preview.js";
import { useFlow, type FlowSize } from "./provider.js";

export type FlowTab = { id: string; label: string };

/** Equal-width tabs. The host chooses the next active ID when closing a tab. */
export function FlowTabs<T extends FlowTab>({ label, items, value, onChange, onReorder, onClose, children, size }: {
  size?: FlowSize;
  label: string;
  items: readonly T[];
  value: string;
  onChange: (id: string) => void;
  onReorder?: (items: T[]) => void;
  onClose?: (id: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const { transition, en, size: inherited } = useFlow("FlowSelector");
  const keys = JSON.stringify(items.map(item => item.id));
  const selected = items.findIndex(item => item.id === value);
  const tab = (i: number) => list.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[i];
  useLayoutEffect(() => {
    const node = list.current!;
    const pitch = node.firstElementChild?.clientWidth;
    if (!pitch || selected < 0) return;
    // Reveal the destination slot, not the tab's still-animating visual bounds.
    const left = selected * pitch;
    if (left < node.scrollLeft) node.scrollLeft = left;
    else if (left + pitch > node.scrollLeft + node.clientWidth) node.scrollLeft = left + pitch - node.clientWidth;
  }, [selected, keys]);
  function reorder(from: number, to: number) {
    if (from !== to && to >= 0 && to < items.length) onReorder?.(moveItem(items, from, to));
  }
  const { preview, start, events } = usePreview<{ from: number; to: number; offset: number }>(
    `${keys}:${!!onReorder}`, ({ from, to }) => reorder(from, to));
  function close(i: number) {
    if (!onClose || preview) return;
    tab(i === selected ? (i + 1 < items.length ? i + 1 : i - 1) : selected)?.focus();
    onClose(items[i].id);
  }
  function placement(i: number) {
    const held = preview?.from === i;
    let position = i;
    if (preview) {
      if (held) position += preview.offset;
      else if (i > preview.from && i <= preview.to) position--;
      else if (i < preview.from && i >= preview.to) position++;
    }
    return { initial: false as const, animate: { x: `${position * 100}%` }, transition: held ? { duration: 0 } : transition };
  }
  return <div className="fk-tabs" data-flow-size={size ?? inherited}>
    <div role="tablist" aria-label={label} ref={list} {...events}>
      {items.map((item, i) => {
        const held = preview?.from === i;
        return <motion.div key={item.id} role="presentation" data-held={held} data-selected={selected === i}
          {...placement(i)}>
          {onReorder && <span aria-hidden className="fk-tab-grip" onPointerDown={e => {
            e.preventDefault();
            const node = list.current!;
            const box = node.getBoundingClientRect();
            const slot = e.currentTarget.parentElement!.getBoundingClientRect();
            const pitch = slot.width;
            if (!pitch) return;
            // Catch a moving tab at its displayed position, not its logical slot.
            const startX = e.clientX;
            const grabX = startX - slot.left;
            let moved = false;
            let to = i;
            start(e, p => {
              moved ||= Math.abs(p.clientX - startX) >= 2;
              const x = p.clientX - grabX - box.left + node.scrollLeft;
              const inside = p.clientX >= box.left && p.clientX <= box.right && p.clientY >= box.top && p.clientY <= box.bottom;
              const position = Math.max(0, Math.min(items.length - 1, x / pitch));
              if (!inside || !moved) to = i;
              else if (Math.abs(position - to) > .56) to = Math.round(position);
              return { from: i, to, offset: position - i };
            });
          }}>⠿</span>}
          <button type="button" role="tab" id={`${id}-${i}`} aria-selected={selected === i}
            aria-controls={selected === i ? `${id}-panel` : undefined}
            tabIndex={i === selected || (selected < 0 && i === 0) ? 0 : -1}
            onClick={() => { if (!preview && i !== selected) onChange(item.id); }}
            onKeyDown={e => {
              if (preview) return;
              if (e.key === "Delete" && onClose) { e.preventDefault(); close(i); return; }
              const delta = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
              if (!delta && e.key !== "Home" && e.key !== "End") return;
              e.preventDefault();
              if (e.altKey && delta) return reorder(i, i + delta);
              const next = delta ? (i + delta + items.length) % items.length : e.key === "Home" ? 0 : items.length - 1;
              tab(next)?.focus();
              if (selected !== next) onChange(items[next].id);
            }}>{item.label}</button>
          {onClose && <button type="button" aria-label={`${en ? "Close " : "关闭"}${item.label}`} tabIndex={-1} onClick={() => close(i)}>×</button>}
        </motion.div>;
      })}
      {selected >= 0 && <motion.i aria-hidden {...placement(selected)} />}
    </div>
    {selected >= 0 && <div role="tabpanel" tabIndex={0} id={`${id}-panel`} aria-labelledby={`${id}-${selected}`}>{children}</div>}
  </div>;
}
