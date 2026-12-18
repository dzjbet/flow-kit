"use client";
import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

export function FlowCard({ title, artwork, open, onChange, children, size }: {
  size?: FlowSize;
  title: string;
  artwork: ReactNode;
  open: boolean;
  onChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const { transition, reduced, size: inherited } = useFlow();
  const id = useId();
  return <motion.article className="fk-card" data-flow-size={size ?? inherited} layout={!reduced} transition={transition}
    style={{ borderRadius: 18 }}>
    <button type="button" aria-expanded={open} aria-controls={id} onClick={() => onChange(!open)}>
      <motion.span layout={!reduced} className="fk-artwork" aria-hidden transition={transition}>
        {artwork}
      </motion.span>
      <motion.strong layout={reduced ? false : "position"} transition={transition}>{title}</motion.strong>
      <motion.span aria-hidden layout={reduced ? false : "position"} initial={false}
        animate={{ rotate: open ? 45 : 0 }} transition={transition}>+</motion.span>
    </button>
    <motion.div id={id} inert={!open} aria-hidden={!open} initial={false}
      style={{ overflow: "hidden" }} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
      transition={transition}>
      <div className="fk-card-content">{children}</div>
    </motion.div>
  </motion.article>;
}
