"use client";
import { useId, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

/** One persistent control. Progress, announcements and actions belong to the host. */
export function FlowIsland({ title, icon, status, open, onChange, children, size }: {
  size?: FlowSize;
  title: string;
  icon: ReactNode;
  status?: string;
  open: boolean;
  onChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const { transition, reduced, size: inherited } = useFlow("FlowIsland");
  const control = useRef<HTMLButtonElement>(null);
  const id = useId();
  return <motion.div className="fk-island" data-open={open} layout={!reduced}
    style={{ borderRadius: open ? 28 : 24 }} transition={transition}
    onKeyDown={e => {
      if (open && e.key === "Escape" && !e.defaultPrevented) {
        e.stopPropagation();
        control.current?.focus({ preventScroll: true });
        onChange(false);
      }
    }}>
    <motion.button className="fk-island-trigger" data-flow-size={size ?? inherited} type="button" layout={reduced ? false : "position"} ref={control}
      aria-expanded={open} aria-controls={id} transition={transition} onClick={() => onChange(!open)}>
      <motion.span key={title} aria-hidden initial={reduced ? false : { scale: .65 }}
        animate={{ scale: 1 }} transition={transition}>{icon}</motion.span>
      <strong>{title}</strong><small>{status}</small>
      <motion.span aria-hidden initial={false} animate={{ rotate: open ? 180 : 0 }} transition={transition}>⌄</motion.span>
    </motion.button>
    <div id={id} hidden={!open}>
      {open && <motion.div initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }}
        transition={transition}>{children}</motion.div>}
    </div>
  </motion.div>;
}
