"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

/** Integer percentage. Pointer input snaps within two points of a tick. */
export function FlowSlider({ value, label, onChange, refined = false }: {
  value: number;
  label: string;
  onChange: (percent: number) => void;
  refined?: boolean;
}) {
  const { transition, reduced } = useFlow();
  const [pointer, setPointer] = useState<number | null>(null);
  const dragging = pointer !== null;
  const follow = dragging ? { duration: 0 } : transition;
  const tactile = refined && dragging && !reduced;
  const tick = Math.round(value / 25) * 25;
  const proximity = tactile ? Math.max(0, 1 - Math.abs(value - tick) / 9) : 0;
  // A small visual stretch while pinned. The rail and readout always use the host value.
  const tension = tactile && value === tick ? Math.max(-2, Math.min(2, pointer - tick)) : 0;
  const release = () => setPointer(null);
  return (
    <div className="fk-slider">
      <div className="fk-rail">
        <motion.div initial={false} animate={{ scaleX: value / 100 }}
          transition={follow} className="fk-fill" />
        {[0, 25, 50, 75, 100].map((n) =>
          <motion.i key={n} style={{ left: `${n}%` }} data-filled={n <= value}
            initial={false} transition={transition}
            animate={{ scale: n === tick ? 1 + proximity * 1.5 : 1 }} />)}
        <motion.div className="fk-thumb" initial={false}
          animate={{
            left: `${value}%`,
            x: tension * 1.4 + (tick - value) * proximity * .7,
            scale: dragging && !reduced ? 1.15 + proximity * .1 : 1,
          }}
          transition={{ ...transition, left: follow }}>
          <motion.span initial={false} transition={transition}
            animate={{ x: "-50%", y: tactile ? -4 - proximity * 3 : 0 }}>
            {value}%
          </motion.span>
        </motion.div>
      </div>
      <input type="range" min={0} max={100} step={1} value={value}
        aria-label={label} aria-valuetext={`${value}%`}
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
          if (refined && dragging) setPointer(raw);
          const tick = Math.round(raw / 25) * 25;
          const next = dragging && Math.abs(tick - raw) <= 2 ? tick : raw;
          if (next !== value) onChange(next);
        }}
      />
    </div>
  );
}
