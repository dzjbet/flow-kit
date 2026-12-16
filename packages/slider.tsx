"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

/** Integer percentage. Pointer input snaps within two points of a tick. */
export function FlowSlider({ value, label, onChange }: {
  value: number;
  label: string;
  onChange: (percent: number) => void;
}) {
  const { transition, reduced } = useFlow();
  const [dragging, setDragging] = useState(false);
  const follow = dragging ? { duration: 0 } : transition;
  return (
    <div className="fk-slider">
      <div className="fk-rail">
        <motion.div initial={false} animate={{ scaleX: value / 100 }}
          transition={follow} className="fk-fill" />
        {[0, 25, 50, 75, 100].map((n) =>
          <i key={n} style={{ left: `${n}%` }} data-filled={n <= value} />)}
        <motion.div className="fk-thumb" initial={false}
          animate={{ left: `${value}%`, scale: dragging && !reduced ? 1.15 : 1 }}
          transition={{ ...transition, left: follow }}>
          <span>{value}%</span>
        </motion.div>
      </div>
      <input type="range" min={0} max={100} step={1} value={value}
        aria-label={label} aria-valuetext={`${value}%`}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        onLostPointerCapture={() => setDragging(false)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={() => setDragging(false)}
        onBlur={() => setDragging(false)}
        onChange={(e) => {
          const raw = e.currentTarget.valueAsNumber;
          const tick = Math.round(raw / 25) * 25;
          const next = dragging && Math.abs(tick - raw) <= 2 ? tick : raw;
          if (next !== value) onChange(next);
        }}
      />
    </div>
  );
}
