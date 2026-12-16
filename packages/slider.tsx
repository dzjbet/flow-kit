"use client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

/** Integer range. Pointer snapping is separate from the native keyboard step. */
export function FlowSlider({ value, label, onChange, name, disabled,
  min = 0, max = 100, step = 1, marks, snap = true, formatValue }: {
  value: number;
  label: string;
  onChange: (value: number) => void;
  name?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  marks?: readonly number[];
  snap?: boolean;
  formatValue?: (value: number) => string;
}) {
  const { transition, reduced } = useFlow("FlowSlider");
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
  useEffect(() => { setPointer(null); }, [disabled, min, max, step]);
  const nearest = (n: number) => ticks.reduce((a, b) => Math.abs(n - b) < Math.abs(n - a) ? b : a, ticks[0] ?? n);
  const dragging = pointer !== null && !disabled;
  const follow = dragging ? { duration: 0 } : transition;
  const tactile = dragging && !reduced;
  const tick = nearest(value);
  const distance = percent(tick) - position;
  const magnetic = tactile && snap && ticks.length > 0;
  const proximity = magnetic ? Math.max(0, 1 - Math.abs(distance) / 9) : 0;
  // A small visual stretch while pinned. The rail and readout always use the host value.
  const tension = magnetic && value === tick ? Math.max(-2, Math.min(2, percent(pointer) - position)) : 0;
  const anchor = position < 10 ? 10 + position * 4 : position > 90 ? 90 - (100 - position) * 4 : 50;
  const release = () => setPointer(null);
  return (
    <div className="fk-slider" data-disabled={disabled} dir="ltr">
      <div className="fk-rail">
        <motion.div initial={false} animate={{ scaleX: position / 100 }}
          transition={follow} className="fk-fill" />
        {ticks.map((n) =>
          <motion.i key={n} style={{ left: `${percent(n)}%` }} data-filled={n <= value}
            initial={false} transition={transition}
            animate={{ scale: n === tick ? 1 + proximity * 1.5 : 1 }} />)}
        <motion.div className="fk-thumb" initial={false}
          animate={{
            left: `${position}%`,
            x: tension * 1.4 + distance * proximity * .7,
            scale: dragging && !reduced ? 1.15 + proximity * .1 : 1,
          }}
          transition={{ ...transition, left: follow }}>
          <motion.span initial={false} transition={transition}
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
          setPointer(value);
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
          const next = dragging && snap && Math.abs(tick - raw) <= range * .02 ? tick : raw;
          if (next !== value) onChange(next);
        }}
      />
    </div>
  );
}
