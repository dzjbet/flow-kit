"use client";
import { useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

/** Integer range. Pointer snapping is separate from the native keyboard step. */
export function FlowSlider({ value, label, onChange, name, disabled, size,
  min = 0, max = 100, step = 1, marks, snap = true, formatValue }: {
  value: number;
  size?: FlowSize;
  label: string;
  onChange: (value: number) => void;
  name?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  marks?: readonly number[];
  snap?: boolean | "progressive";
  formatValue?: (value: number) => string;
}) {
  const { transition, reduced, size: inherited } = useFlow("FlowSlider");
  const [pointer, setPointer] = useState<number | null>(null);
  const range = max - min;
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || !Number.isSafeInteger(step)
    || range <= 0 || step <= 0 || range % step !== 0)
    throw new RangeError("FlowSlider requires an increasing integer range divisible by step.");
  const percent = (n: number) => (n - min) / range * 100;
  const position = percent(value);
  const text = formatValue ? formatValue(value) : min === 0 && max === 100 ? `${value}%` : String(value);
  const ticks = useMemo(() =>
    [...new Set(marks ?? [min, min + range / 4, min + range / 2, min + range * .75, max])]
      .filter(n => n >= min && n <= max && (n - min) % step === 0),
    [marks, min, max, range, step]);
  useEffect(() => { setPointer(null); }, [disabled, min, max, step, snap]);
  const nearest = (n: number) => ticks.reduce((a, b) => Math.abs(n - b) < Math.abs(n - a) ? b : a, ticks[0] ?? n);
  const dragging = pointer !== null && !disabled;
  useEffect(() => {
    if (!dragging) return;
    const cancel = () => setPointer(null);
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, [dragging]);
  const follow = dragging ? { duration: 0 } : transition;
  const tactile = dragging && !reduced;
  const progressive = snap === "progressive";
  const cursor = useMotionValue(0);
  const speed = useVelocity(cursor);
  const lean = useSpring(useTransform(speed, [-900, 0, 900], [-1, 0, 1]), { stiffness: 480, damping: 32 });
  const stretch = useTransform(lean, n => progressive && tactile ? 1 + Math.abs(n) * .16 : 1);
  const tilt = useTransform(lean, n => progressive && tactile ? n * 6 : 0);
  const tick = nearest(value);
  const distance = percent(tick) - position;
  const magnetic = tactile && snap && ticks.length > 0;
  const proximity = magnetic ? Math.max(0, 1 - Math.abs(distance) / (progressive ? 12 : 9)) : 0;
  // A small visual stretch while pinned. The rail and readout always use the host value.
  const entry = 2;
  const limit = progressive ? 3.5 : entry;
  const pinned = magnetic && value === tick;
  const tension = pinned ? Math.max(-limit, Math.min(limit, percent(pointer) - position)) : 0;
  const pull = progressive ? proximity ** 2 * 1.6 : proximity * .7;
  const anchor = position < 10 ? 10 + position * 4 : position > 90 ? 90 - (100 - position) * 4 : 50;
  const release = () => setPointer(null);
  return (
    <div className="fk-slider" data-flow-size={size ?? inherited} data-disabled={disabled} dir="ltr">
      <div className="fk-rail">
        <motion.div initial={false} animate={{ scaleX: position / 100 }}
          transition={follow} className="fk-fill" />
        {ticks.map((n) =>
          <motion.i key={n} style={{ left: `${percent(n)}%` }} data-filled={n <= value}
            initial={false} transition={transition}
            animate={{ scale: progressive && magnetic
              ? 1 + 1.7 * Math.max(0, 1 - Math.abs(percent(n) - position) / 30) ** 2
              : n === tick ? 1 + proximity * 1.5 : 1 }} />)}
        <motion.div className="fk-thumb" data-held={dragging} data-pinned={pinned} initial={false}
          style={{ scaleX: stretch }}
          animate={{
            left: `${position}%`,
            x: tension * 1.4 + distance * pull,
            scale: tactile ? 1.15 + proximity * .1 : 1,
          }}
          transition={{ ...transition, left: follow }}>
          <motion.span initial={false} transition={transition} style={{ rotate: tilt }}
            aria-hidden animate={{ x: `${-anchor}%`, y: tactile ? -4 - proximity * 3 : 0 }}>
            {text}
          </motion.span>
        </motion.div>
      </div>
      <input type="range" name={name} disabled={disabled} min={min} max={max} step={step} value={value}
        aria-label={label} aria-valuetext={text}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          if (progressive && !reduced) cursor.jump(e.clientX);
          setPointer(value);
        }}
        onPointerMove={e => {
          if (progressive && tactile && e.isPrimary && (e.buttons & 1)) cursor.set(e.clientX);
        }}
        onLostPointerCapture={release}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={release}
        onBlur={release}
        onChange={(e) => {
          const raw = e.currentTarget.valueAsNumber;
          if (dragging) setPointer(raw);
          const tick = nearest(raw);
          // Only a mark already accepted by the host can resist departure.
          const radius = value === tick ? limit : entry;
          const next = dragging && snap && Math.abs(tick - raw) <= range * radius / 100 ? tick : raw;
          if (next !== value) onChange(next);
        }}
      />
    </div>
  );
}
