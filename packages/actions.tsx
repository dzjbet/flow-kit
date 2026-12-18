"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

type Action = { label: string; onClick: () => void };
const widths = { mini: 64, small: 72, medium: 88, large: 104 };
const extra = 32;

function RevealButton({ action, direction, active, x, elastic, close, width }: {
  width: number;
  action: Action;
  direction: number;
  active: boolean;
  x: MotionValue<number>;
  elastic: boolean;
  close: () => void;
}) {
  // Slide the background in from the edge. The label stays centered in the exposed area.
  const travel = useTransform(x, n => Math.max(0, Math.min(width + extra, direction * n)));
  const slide = useTransform(travel, n => direction * (n - width - extra));
  const center = useTransform(slide, n => -n / 2);
  const scale = useTransform(travel, [0, width, width + extra], [.7, 1, 1.08]);
  const opacity = useTransform(travel, [12, 64], [0, 1]);
  return <motion.button type="button" inert={!active}
    style={{ width: elastic ? width + extra : width, [direction === 1 ? "left" : "right"]: 0, x: elastic ? slide : 0 }}
    onClick={() => { close(); action.onClick(); }}>
    <motion.span style={{ display: "block", x: elastic ? center : 0, scale: elastic ? scale : 1, opacity: elastic ? opacity : 1 }}>
      {action.label}
    </motion.span>
  </motion.button>;
}

/** Slide a non-interactive summary to expose an explicit action on either side. */
export function SwipeActions({ label, children, left, right, elastic = false, size }: {
  size?: FlowSize;
  label: string;
  children: ReactNode;
  left: Action;
  right: Action;
  elastic?: boolean;
}) {
  const { transition, reduced, size: inherited } = useFlow();
  const controlSize = size ?? inherited;
  const width = widths[controlSize];
  const stretch = elastic && !reduced;
  const [side, setSide] = useState(0);
  const x = useMotionValue(0);
  const face = useRef<HTMLDivElement>(null);
  const grab = useRef<{ id: number; start: number; origin: number } | null>(null);
  const previousWidth = useRef(width);
  useLayoutEffect(() => {
    if (width === previousWidth.current) return;
    previousWidth.current = width;
    grab.current = null;
    x.jump(side * width);
  }, [width, side, x]);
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
  return <div className="fk-actions" data-flow-size={controlSize}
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
        const raw = g.origin + e.clientX - g.start;
        // Re-grabbing the return spring must not compress its current offset a second time.
        const edge = stretch && raw * g.origin > 0 ? Math.max(width, Math.abs(g.origin)) : width;
        const over = Math.abs(raw) - edge;
        if (over <= 0) x.set(raw);
        else {
          const room = stretch ? Math.max(0, width + extra - edge) : 0;
          x.set(Math.sign(raw) * (edge + room * over / (room + over)));
        }
      }}
      onPointerUp={e => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        const velocity = reduced ? 0 : x.getVelocity();
        const projection = stretch ? Math.max(-width, Math.min(width, velocity * .1)) : velocity * .08;
        const end = x.get() + projection;
        reveal(Math.abs(e.clientX - g.start) < 4 || Math.abs(end) < width / 2 ? 0 : Math.sign(end));
      }}
      onLostPointerCapture={e => { if (grab.current?.id === e.pointerId) reveal(side); }}>
      {children}
    </motion.div>
    {[left, right].map((action, i) => <RevealButton key={i} action={action} direction={i ? -1 : 1}
      active={side === (i ? -1 : 1)} x={x} elastic={stretch} width={width}
      close={() => { face.current?.focus(); reveal(0); }} />)}
  </div>;
}
