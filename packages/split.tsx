"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

export function SplitPane({ first, second, value, onChange, label }: {
  first: ReactNode;
  second: ReactNode;
  value: number;
  onChange: (percent: number) => void;
  label: string;
}) {
  const { transition } = useFlow();
  const root = useRef<HTMLDivElement>(null);
  const [grab, setGrab] = useState<{ pointer: number; percent: number; offset: number } | null>(null);
  const percent = grab?.percent ?? value;
  useEffect(() => {
    const cancel = () => setGrab(null);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
    };
  }, []);
  function ratio(x: number, offset: number) {
    const rect = root.current!.getBoundingClientRect();
    return Math.max(0, Math.min(80, (x - offset - rect.left) * 100 / rect.width));
  }
  return <div className="fk-split" ref={root}>
    <motion.div inert={percent === 0} initial={false} animate={{ width: `${percent}%` }}
      transition={grab ? { duration: 0 } : transition}>{first}</motion.div>
    <div role="separator" tabIndex={0} aria-orientation="vertical" aria-label={label}
      aria-valuemin={0} aria-valuemax={80} aria-valuenow={Math.round(percent)}
      onKeyDown={e => {
        if (e.key === "Escape") { setGrab(null); return; }
        if (grab) return;
        if (e.key === "ArrowLeft") onChange(value <= 20 ? 0 : value - 1);
        else if (e.key === "ArrowRight") onChange(value === 0 ? 20 : Math.min(value + 1, 80));
        else if (e.key === "Home") onChange(0);
        else if (e.key === "End") onChange(80);
        else if (e.key === "Enter") onChange(value ? 0 : 50);
        else return;
        e.preventDefault();
      }}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        const left = e.currentTarget.getBoundingClientRect().left;
        setGrab({ pointer: e.pointerId, percent: ratio(left, 0), offset: e.clientX - left });
      }}
      onPointerMove={e => {
        if (grab?.pointer === e.pointerId)
          setGrab({ ...grab, percent: ratio(e.clientX, grab.offset) });
      }}
      onPointerUp={e => {
        if (grab?.pointer !== e.pointerId) return;
        const p = ratio(e.clientX, grab.offset);
        setGrab(null);
        const next = p < 12 ? 0 : Math.abs(p - 50) <= 4 ? 50 : Math.max(20, Math.round(p));
        if (next !== value) onChange(next);
      }}
      onLostPointerCapture={() => setGrab(null)}
    />
    <div>{second}</div>
  </div>;
}
