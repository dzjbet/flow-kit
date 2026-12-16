"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

export function FlowSwitch({ checked, onChange, label, disabled, name, value = "on", draggable = false }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  name?: string;
  value?: string;
  draggable?: boolean;
}) {
  const { transition, reduced } = useFlow("FlowSwitch");
  const gesture = useRef<{ id: number; start: number; moved: boolean } | null>(null);
  const [preview, show] = useState<number | null>(null);
  const skipClick = useRef(false);
  function cancel() {
    if (!gesture.current) return;
    gesture.current = null;
    skipClick.current = true;
    show(null);
  }
  useEffect(() => { cancel(); }, [checked, disabled, draggable]);
  useEffect(() => {
    if (preview === null) return;
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, [preview === null]);
  const offset = (delta: number) => Math.max(0, Math.min(1, Number(checked) + delta / 20));
  return <>
    <button type="button" className="fk-switch" aria-label={label} role="switch"
      aria-checked={checked} disabled={disabled} data-drag={draggable}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        skipClick.current = false;
        if (!draggable || disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        gesture.current = { id: e.pointerId, start: e.clientX, moved: false };
        show(Number(checked));
      }}
      onPointerMove={e => {
        const g = gesture.current;
        if (g?.id !== e.pointerId) return;
        const delta = e.clientX - g.start;
        g.moved ||= Math.abs(delta) >= 4;
        if (g.moved) show(offset(delta));
      }}
      onPointerUp={e => {
        const g = gesture.current;
        if (g?.id !== e.pointerId) return;
        const delta = e.clientX - g.start;
        gesture.current = null;
        show(null);
        skipClick.current = true;
        const box = e.currentTarget.getBoundingClientRect();
        if (e.clientY < box.top - 12 || e.clientY > box.bottom + 12) return;
        if (!g.moved && Math.abs(delta) < 4) {
          skipClick.current = false;
          return;
        }
        const next = offset(delta) >= .5;
        if (next !== checked && !disabled) onChange(next);
      }}
      onLostPointerCapture={cancel}
      onPointerCancel={cancel}
      onBlur={cancel}
      onKeyDown={e => {
        if (gesture.current && e.key === "Escape") { e.stopPropagation(); cancel(); }
      }}
      onClick={e => {
        // A drag can also generate a native click. Keyboard activation has detail 0.
        if (e.detail && skipClick.current) return;
        onChange(!checked);
      }}>
      <motion.span className="fk-knob" initial={false}
        animate={{ x: `${100 * (preview ?? Number(checked))}%`, scaleX: preview !== null && !reduced ? 1.14 : 1 }}
        transition={preview === null ? transition : { ...transition, x: { duration: 0 } }} />
    </button>
    {name && checked && <input type="hidden" name={name} value={value} disabled={disabled} />}
  </>;
}
