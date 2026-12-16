"use client";
import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type RefObject } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useFlow } from "./provider.js";
import { useFloating } from "./floating.js";

type Tip = { text: string; placement?: "top" | "bottom" };

function Bubble({ anchor, text, placement = "top" }: Tip & { anchor: RefObject<HTMLSpanElement | null> }) {
  const ref = useFloating(anchor, placement);
  const present = useIsPresent();
  const { transition, reduced } = useFlow("FlowTooltip");
  const hidden = { opacity: 0, scale: reduced ? 1 : .92 };
  return <motion.div ref={ref} popover="manual" role="tooltip" className="fk-floating fk-tooltip"
    aria-hidden={!present} inert={!present}
    initial={hidden} animate={{ opacity: 1, scale: 1 }} exit={hidden}
    transition={transition}>{text}</motion.div>;
}

export function FlowTooltip({ text, placement, delay = 320, children }: Tip & {
  delay?: number;
  children: ReactElement<{ "aria-describedby"?: string }>;
}) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [open, show] = useState(false);
  function close() {
    clearTimeout(timer.current);
    show(false);
  }
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close();
    };
    if (open) document.addEventListener("keydown", escape, true);
    window.addEventListener("blur", close);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("keydown", escape, true);
      window.removeEventListener("blur", close);
    };
  }, [open]);
  return <span ref={anchor} className="fk-tip-anchor"
    onPointerEnter={e => {
      if (e.pointerType === "touch") return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => show(true), delay);
    }}
    onPointerLeave={() => {
      clearTimeout(timer.current);
      timer.current = setTimeout(close, 120);
    }}
    onPointerDown={close} onBlur={close}
    onFocus={e => { if (e.target.matches(":focus-visible")) show(true); }}>
    {cloneElement(children, { "aria-describedby": [children.props["aria-describedby"], id].filter(Boolean).join(" ") })}
    <span hidden id={id}>{text}</span>
    <AnimatePresence>{open && <Bubble anchor={anchor} placement={placement} text={text} />}</AnimatePresence>
  </span>;
}
