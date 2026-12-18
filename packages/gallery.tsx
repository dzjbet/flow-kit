"use client";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

/** A short two-column collection. Keep the source slot and button during expansion. */
export function FlowGallery<T extends { id: string; title: string }>({
  items, value, onChange, artwork, detail, size,
}: {
  size?: FlowSize;
  items: readonly T[];
  value: string | null;
  onChange: (id: string | null) => void;
  artwork: (item: T) => ReactNode;
  detail: (item: T) => ReactNode;
}) {
  const { transition, reduced, en, size: inherited } = useFlow("FlowGallery");
  const active = items.find(item => item.id === value);
  const root = useRef<HTMLDivElement>(null);
  const last = useRef(active?.id);
  const id = useId();
  useLayoutEffect(() => {
    if (last.current === active?.id) return;
    const target = active?.id ?? last.current;
    last.current = active?.id;
    const index = items.findIndex(item => item.id === target);
    root.current?.children[index]?.querySelector("button")?.focus({ preventScroll: true });
  }, [active, items]);
  return <div className="fk-gallery" data-flow-size={size ?? inherited} ref={root} onKeyDown={e => {
    if (active && e.key === "Escape" && !e.defaultPrevented) {
      e.stopPropagation();
      onChange(null);
    }
  }}>
    {items.map((item, i) => {
      const open = item === active;
      const dim = !!active && !open;
      return <div key={item.id} inert={dim} aria-hidden={dim} className="fk-gallery-slot">
        <motion.article layout={!reduced} className="fk-record" data-open={open}
          style={{ borderRadius: open ? 26 : 18 }} transition={transition}
          initial={false} animate={{ opacity: dim ? 0 : 1 }}>
          <motion.button layout={!reduced} type="button" aria-expanded={open}
            aria-label={open ? `${en ? "Back" : "返回"} · ${item.title}` : item.title}
            onClick={() => onChange(open ? null : item.id)} transition={transition}>
            <motion.span layout={!reduced} aria-hidden className="fk-record-art"
              style={{ borderRadius: open ? 18 : 12 }} transition={transition}>
              {artwork(item)}
            </motion.span>
            <motion.strong layout={reduced ? false : "position"} transition={transition}
              id={`${id}-${i}`}>{item.title}</motion.strong>
            {open && <span className="fk-record-close" aria-hidden>×</span>}
          </motion.button>
          {open && <motion.div role="region" aria-labelledby={`${id}-${i}`}
            initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} transition={transition}
            className="fk-record-body">{detail(item)}</motion.div>}
        </motion.article>
      </div>;
    })}
  </div>;
}
