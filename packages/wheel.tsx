"use client";
import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { useFlow } from "./provider.js";

const pitch = 42;

export function WheelPicker({ items, label, value, onChange }: {
  items: readonly string[];
  label: string;
  value: number;
  onChange: (index: number) => void;
}) {
  const { transition, reduced } = useFlow();
  const node = useRef<HTMLDivElement>(null);
  const grab = useRef<{ id: number; start: number; origin: number } | null>(null);
  const y = useMotionValue(-value * pitch);
  const last = items.length - 1;
  const clamp = (n: number) => Math.max(0, Math.min(last, n));

  function choose(index: number) {
    const next = clamp(Math.round(index));
    if (next !== value) onChange(next);
    else animate(y, -value * pitch, transition);
  }

  useEffect(() => {
    const el = node.current;
    if (!el) return;
    grab.current = null;
    animate(y, -value * pitch, transition);
    let delta = 0;
    let timer: ReturnType<typeof setTimeout>;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || !e.deltaY || grab.current || !e.cancelable) return;
      e.preventDefault();
      delta += e.deltaMode ? Math.sign(e.deltaY) * pitch : e.deltaY;
      clearTimeout(timer);
      timer = setTimeout(() => { delta = 0; }, 140);
      if (Math.abs(delta) >= pitch / 2) {
        choose(value + Math.sign(delta));
        delta = 0;
      }
    }
    const cancel = () => {
      if (grab.current) {
        grab.current = null;
        animate(y, -value * pitch, transition);
      }
    };
    el.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("blur", cancel);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("blur", cancel);
      y.stop();
    };
  }, [value, last, transition, onChange, y]);

  if (!items.length) return null;
  return (
    <div ref={node} className="fk-wheel" role="spinbutton" tabIndex={0}
      aria-label={label} aria-valuemin={0} aria-valuemax={last}
      aria-valuenow={value} aria-valuetext={items[value]}
      onKeyDown={(e) => {
        const next = { ArrowUp: value - 1, ArrowDown: value + 1, Home: 0, End: last, Escape: value };
        if (!Object.hasOwn(next, e.key)) return;
        e.preventDefault();
        grab.current = null;
        choose(next[e.key as keyof typeof next]);
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        y.stop();
        grab.current = { id: e.pointerId, start: e.clientY, origin: y.get() };
      }}
      onPointerMove={(e) => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        y.set(-pitch * clamp((g.start - e.clientY - g.origin) / pitch));
      }}
      onPointerUp={(e) => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        grab.current = null;
        const box = e.currentTarget.getBoundingClientRect();
        const tap = Math.abs(e.clientY - g.start) < 4;
        const coast = reduced ? 0 : Math.max(-4 * pitch, Math.min(4 * pitch, y.getVelocity() * .12));
        choose(((tap ? e.clientY - box.top - box.height / 2 : -coast) - y.get()) / pitch);
      }}
      onLostPointerCapture={(e) => {
        if (grab.current?.id !== e.pointerId) return;
        grab.current = null;
        choose(value);
      }}
      style={{height: pitch * 5, lineHeight: `${pitch}px`}}
    >
      <motion.div aria-hidden style={{ y, paddingTop: pitch * 2 }}>
        {items.map((text, i) => <div key={i} data-selected={i === value}>{text}</div>)}
      </motion.div>
    </div>
  );
}
