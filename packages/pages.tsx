"use client";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

/** Two mounted views preserve scroll, focus targets and unfinished fields. */
export function FlowPages({ title, artwork, summary, children, open, onChange }: {
  title: string;
  artwork: ReactNode;
  summary: ReactNode;
  children: ReactNode;
  open: boolean;
  onChange: (open: boolean) => void;
}) {
  const { reduced, transition } = useFlow();
  const id = useId();
  const launch = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const previous = useRef(open);
  useLayoutEffect(() => {
    if (previous.current === open) return;
    previous.current = open;
    (open ? back : launch).current?.focus({ preventScroll: true });
  }, [open]);
  const cover = (
    <motion.span className="fk-page-cover" layoutId={reduced ? undefined : id}
      aria-hidden transition={transition} style={{ borderRadius: 14 }}>
      {artwork}
    </motion.span>
  );
  return <div className="fk-pages" onKeyDown={e => {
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
      <button type="button" ref={back} onClick={() => onChange(false)}>‹ 返回</button>
      <span className="fk-page-large">{open && cover}</span>
      <strong>{title}</strong>
      {children}
    </motion.div>
  </div>;
}
