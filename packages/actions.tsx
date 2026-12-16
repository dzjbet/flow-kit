"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { useFlow } from "./provider.js";

type Action = { label: string; onClick: () => void };
const width = 88;

/** Slide a non-interactive summary to expose an explicit action on either side. */
export function SwipeActions({ label, children, left, right }: {
  label: string;
  children: ReactNode;
  left: Action;
  right: Action;
}) {
  const { transition, reduced } = useFlow();
  const [side, setSide] = useState(0);
  const x = useMotionValue(0);
  const face = useRef<HTMLDivElement>(null);
  const grab = useRef<{ id: number; start: number; origin: number } | null>(null);
  function reveal(next: number) {
    grab.current = null;
    setSide(next);
    animate(x, width * next, transition);
  }
  useEffect(() => {
    const close = () => reveal(0);
    window.addEventListener("blur", close);
    return () => window.removeEventListener("blur", close);
  }, [transition]);
  return <div className="fk-actions"
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) reveal(0); }}
    onKeyDown={e => {
      if (e.key === "Escape") {
        reveal(0);
        face.current?.focus();
      }
    }}>
    <motion.div ref={face} className="fk-action-face" style={{ x }}
      role="group" aria-label={label} aria-keyshortcuts="ArrowLeft ArrowRight Escape" tabIndex={0}
      onKeyDown={e => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          reveal(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        x.jump(x.get());
        grab.current = { id: e.pointerId, start: e.clientX, origin: x.get() };
      }}
      onPointerMove={e => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        x.set(Math.max(-width, Math.min(width, g.origin + e.clientX - g.start)));
      }}
      onPointerUp={e => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        const end = x.get() + (reduced ? 0 : x.getVelocity() * .08);
        reveal(Math.abs(e.clientX - g.start) < 4 || Math.abs(end) < width / 2 ? 0 : Math.sign(end));
      }}
      onLostPointerCapture={e => { if (grab.current?.id === e.pointerId) reveal(side); }}>
      {children}
    </motion.div>
    {[left, right].map((action, i) => <button key={i} type="button"
      style={{ width, [i ? "right" : "left"]: 0 }}
      inert={side !== (i ? -1 : 1)}
      onClick={() => {
        face.current?.focus();
        reveal(0);
        action.onClick();
      }}>{action.label}</button>)}
  </div>;
}
