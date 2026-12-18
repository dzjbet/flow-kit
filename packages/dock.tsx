"use client";
import { useEffect, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useFlow, useFlowSettings, type FlowSize } from "./provider.js";

type DockItem = { id: string; label: string; icon: ReactNode };

function Lens({ cursor, index, children }: {
  cursor: MotionValue<number>; index: number; children: ReactNode;
}) {
  const { transition, reduced } = useFlow("FlowDock");
  const options = "mass" in transition ? transition : {};
  const strength = useTransform(cursor, x => Math.exp(-((index - x) ** 2) / 1.35));
  const lift = useSpring(strength, options);
  const spread = useTransform(() => (index - cursor.get()) * strength.get() * 32);
  const push = useSpring(spread, options);
  const x = useTransform(push, n => `${n}%`);
  const y = useTransform(lift, n => `${-Math.max(0, n) * 37}%`);
  const scale = useTransform(lift, n => 1 + .48 * Math.max(0, n));
  return <motion.span aria-hidden style={reduced ? {} : { x, y, scale }}>
    {children}
  </motion.span>;
}

/** The buttons stay put. Only the artwork moves under the pointer. */
export function FlowDock({ items, label, value, onChange, size }: {
  size?: FlowSize;
  items: readonly DockItem[];
  label: string;
  value: string;
  onChange: (id: string) => void;
}) {
  const { size: inherited } = useFlowSettings();
  const cursor = useMotionValue(-10);
  const reset = () => cursor.set(-10);
  useEffect(() => {
    const clear = () => cursor.set(-10);
    window.addEventListener("blur", clear);
    return () => window.removeEventListener("blur", clear);
  }, [cursor]);
  return <div className="fk-dock" data-flow-size={size ?? inherited} role="group" aria-label={label}
    onPointerMove={e => {
      if (e.pointerType === "touch") return;
      const box = e.currentTarget.getBoundingClientRect();
      if (box.width) cursor.set((e.clientX - box.left) * items.length / box.width - .5);
    }} onPointerLeave={reset} onPointerCancel={reset}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) reset(); }}>
    {items.map((item, i) => <button key={item.id} type="button"
      aria-label={item.label} aria-pressed={value === item.id}
      onFocus={e => { if (e.currentTarget.matches(":focus-visible")) cursor.set(i); }}
      onPointerDown={e => { if (e.pointerType === "touch") cursor.set(i); }}
      onPointerUp={e => { if (e.pointerType === "touch") reset(); }}
      onClick={() => onChange(item.id)}
      onKeyDown={e => {
        const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: items.length - 1 };
        if (!Object.hasOwn(next, e.key)) return;
        e.preventDefault();
        const index = (next[e.key as keyof typeof next] + items.length) % items.length;
        e.currentTarget.parentElement!.querySelectorAll("button")[index].focus();
      }}>
      <Lens index={i} cursor={cursor}>{item.icon}</Lens>
    </button>)}
  </div>;
}
