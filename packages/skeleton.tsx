"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

/** The host owns requests. Timers only govern visibility of the placeholder. */
export function FlowSkeleton({ loading, children, placeholder, error, delay = 120, minimum = 380, retain = false, size }: {
  size?: FlowSize;
  loading: boolean;
  retain?: boolean;
  children: ReactNode;
  placeholder?: ReactNode;
  error?: string;
  delay?: number;
  minimum?: number;
}) {
  const { transition, reduced, size: inherited } = useFlow();
  const [shown, show] = useState(false);
  const since = useRef(0);
  useEffect(() => {
    if (error) { show(false); return; }
    if (loading === shown) return;
    const remaining = loading ? delay : minimum - (performance.now() - since.current);
    const timer = setTimeout(() => {
      if (loading) since.current = performance.now();
      show(loading);
    }, Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [loading, shown, delay, minimum, error]);

  if (error) return <div role="alert">{error}</div>;
  return <div aria-busy={loading || shown}>
    {shown ? (
      <div className="fk-placeholder" data-flow-size={size ?? inherited} aria-hidden>
        {placeholder ?? <><i /><i /><i /></>}
      </div>
    ) : (!loading || retain) && (
      <motion.div initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }} transition={transition}>
        {children}
      </motion.div>
    )}
  </div>;
}
