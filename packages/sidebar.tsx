"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

export type SidebarMode = "fixed" | "push" | "overlay";

/** Reserve the rail in layout. Only push mode changes the content width on hover. */
export function FlowSidebar({ mode, children, width = 224, rail = 68, compact = false }: {
  mode: SidebarMode;
  children: ReactNode;
  width?: number;
  rail?: number;
  compact?: boolean;
}) {
  const { transition } = useFlow();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const open = compact || mode === "fixed" || hover || focus;
  useEffect(() => {
    setHover(false);
    setFocus(false);
    return () => clearTimeout(timer.current);
  }, [compact]);
  function peek(next: boolean) {
    clearTimeout(timer.current);
    if (!compact) timer.current = setTimeout(() => setHover(next), next ? 95 : 175);
  }
  return <motion.div className="fk-sidebar" data-expanded={open} data-compact={compact}
    data-mode={mode} initial={false} transition={transition}
    animate={{ width: compact ? "100%" : open && mode !== "overlay" ? width : rail }}>
    <motion.div className="fk-sidebar-panel" initial={false} transition={transition}
      animate={{ width: compact ? "100%" : open ? width : rail }}
      onPointerEnter={e => { if (e.pointerType === "mouse") peek(true); }}
      onPointerLeave={e => { if (e.pointerType === "mouse") peek(false); }}
      onFocusCapture={e => { if (e.target.matches(":focus-visible")) setFocus(true); }}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}
      onKeyDown={e => {
        if (e.key !== "Escape") return;
        clearTimeout(timer.current);
        setHover(false);
        setFocus(false);
      }}>
      {children}
    </motion.div>
  </motion.div>;
}
