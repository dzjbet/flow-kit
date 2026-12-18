"use client";
import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react";
import { animate, motion } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

/** Two mounted views preserve scroll, focus targets and unfinished fields. */
export function FlowPages({ title, artwork, summary, children, open, onChange, size }: {
  size?: FlowSize;
  title: string;
  artwork: ReactNode;
  summary: ReactNode;
  children: ReactNode;
  open: boolean;
  onChange: (open: boolean) => void;
}) {
  const { reduced, transition, en, size: inherited } = useFlow();
  const previousBox = useRef<DOMRect | null>(null);
  const launch = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const previous = useRef(open);
  useLayoutEffect(() => {
    if (previous.current === open) return;
    previous.current = open;
    (open ? back : launch).current?.focus({ preventScroll: true });
  }, [open]);
  // Measure the outgoing artwork before it leaves, including any unfinished
  // transform. The new view owns the entire transition and its cleanup.
  const connect = useCallback((node: HTMLSpanElement | null) => {
    if (!node) return;
    const from = previousBox.current;
    node.style.transform = "none";
    const to = node.getBoundingClientRect();
    let animation: { stop(): void } | undefined;
    if (!reduced && from?.width && to.width) {
      const x = from.left - to.left, y = from.top - to.top, scale = from.width / to.width;
      node.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      animation = animate(node, { x: [x, 0], y: [y, 0], scale: [scale, 1] }, transition);
    }
    return () => {
      previousBox.current = node.getBoundingClientRect();
      animation?.stop();
    };
  }, [reduced, transition]);
  const cover = (
    <span className="fk-page-cover" ref={connect}
      aria-hidden style={{ borderRadius: 14, transformOrigin: "top left" }}>
      {artwork}
    </span>
  );
  return <div className="fk-pages" data-flow-size={size ?? inherited} onKeyDown={e => {
    if (open && e.key === "Escape" && !e.defaultPrevented) {
      e.stopPropagation();
      onChange(false);
    }
  }}>
    <motion.div inert={open} aria-hidden={open} initial={false}
      animate={{ x: open && !reduced ? "-12%" : "0%", opacity: open ? 0 : 1 }}
      transition={transition}>
      <button type="button" ref={launch} onClick={() => onChange(true)}>
        <span className="fk-page-small">{!open && cover}</span>
        <strong>{title}</strong><span aria-hidden>›</span>
      </button>
      {summary}
    </motion.div>
    <motion.div inert={!open} aria-hidden={!open} initial={false}
      animate={{ x: !open && !reduced ? "18%" : "0%", opacity: open ? 1 : 0 }}
      transition={transition}>
        <button type="button" ref={back} onClick={() => onChange(false)}>‹ {en ? "Back" : "返回"}</button>
      <span className="fk-page-large">{open && cover}</span>
      <strong>{title}</strong>
      {children}
    </motion.div>
  </div>;
}
