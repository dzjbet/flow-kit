"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { useFlow } from "./provider.js";

export function FlowSwitch({ checked, onChange, label, disabled, name, value = "on", draggable = false }: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  name?: string;
  value?: string;
  draggable?: boolean | "elastic";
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
  const elastic = draggable === "elastic";
  const progress = preview ?? Number(checked);
  const held = preview !== null && !reduced;
  // Only travel inside the track contributes to deformation, never overshoot.
  const cursor = useMotionValue(0);
  const speed = useVelocity(cursor);
  const squeeze = useSpring(useTransform(speed, [-420, 0, 420], [.1, 0, .1]), { stiffness: 750, damping: 38 });
  // Ease into the two stops visually; release still uses the unmodified midpoint.
  const travel = elastic && held ? progress * progress * (3 - 2 * progress) : progress;
  const knobStyle = { originX: elastic ? travel : .5, "--fk-squeeze": squeeze };
  const stretch = elastic ? .24 + .18 * Math.sin(progress * Math.PI) : .14;
  return <>
    <button type="button" className="fk-switch" aria-label={label} role="switch"
      aria-checked={checked} disabled={disabled} data-drag={!!draggable} data-elastic={elastic}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        skipClick.current = false;
        if (!draggable || disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        gesture.current = { id: e.pointerId, start: e.clientX, moved: false };
        if (elastic && !reduced) cursor.jump(Number(checked) * 20);
        show(Number(checked));
      }}
      onPointerMove={e => {
        const g = gesture.current;
        if (g?.id !== e.pointerId) return;
        const delta = e.clientX - g.start;
        g.moved ||= Math.abs(delta) >= 4;
        if (g.moved) {
          const next = offset(delta);
          if (elastic && !reduced) cursor.set(next * 20);
          show(next);
        }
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
      onLostPointerCapture={e => { if (gesture.current?.id === e.pointerId) cancel(); }}
      onPointerCancel={e => { if (gesture.current?.id === e.pointerId) cancel(); }}
      onBlur={cancel}
      onKeyDown={e => {
        if (gesture.current && e.key === "Escape") { e.stopPropagation(); cancel(); }
      }}
      onClick={e => {
        // A drag can also generate a native click. Keyboard activation has detail 0.
        if (e.detail && skipClick.current) return;
        onChange(!checked);
      }}>
      {elastic && <motion.span className="fk-switch-fill" initial={false}
        animate={{ opacity: travel }} transition={preview === null ? transition : { duration: 0 }} />}
      <motion.span className="fk-knob" data-held={preview !== null} initial={false}
        style={knobStyle}
        animate={{ x: `${100 * travel}%`, scaleX: held ? 1 + stretch : 1, scaleY: held && elastic ? .96 : 1 }}
        transition={preview === null ? transition : { ...transition, x: { duration: 0 } }} />
    </button>
    {name && checked && <input type="hidden" name={name} value={value} disabled={disabled} />}
  </>;
}
