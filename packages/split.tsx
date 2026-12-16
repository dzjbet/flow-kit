"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

const handleWidth = 18;
const snapRadius = 4;

function landing(percent: number) {
  if (percent < 12) return 0;
  if (Math.abs(percent - 50) <= snapRadius) return 50;
  return Math.max(20, Math.round(percent));
}

export function SplitPane({ first, second, value, onChange, label }: {
  first: ReactNode;
  second: ReactNode;
  value: number;
  onChange: (percent: number) => void;
  label: string;
}) {
  const { transition } = useFlow();
  const root = useRef<HTMLDivElement>(null);
  const [grab, setGrab] = useState<{
    pointer: number; start: number; origin: number; width: number; percent: number;
  } | null>(null);
  const raw = grab?.percent ?? value;
  const moved = grab && raw !== grab.origin;
  const target = moved ? landing(raw) : value;
  // Zero slope at the magnet, unit slope where the handle resumes direct tracking.
  const t = (raw - 50) / snapRadius;
  const percent = moved && target === 50 ? 50 + snapRadius * t ** 3 * (2 - t ** 2) : raw;
  useEffect(() => {
    const cancel = () => setGrab(null);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
    };
  }, []);
  function ratio(x: number) {
    if (!grab) return value;
    return Math.max(0, Math.min(80, grab.origin + (x - grab.start) * 100 / grab.width));
  }
  return <div className="fk-split" ref={root} data-dragging={!!grab}>
    <motion.div inert={percent === 0} initial={false}
      animate={{ width: `calc(${percent}% - ${percent * handleWidth / 100}px)` }}
      transition={grab ? { duration: 0 } : transition}>{first}</motion.div>
    <div role="separator" tabIndex={0} aria-orientation="vertical" aria-label={label} style={{ flexBasis: handleWidth }}
      aria-valuemin={0} aria-valuemax={80} aria-valuenow={target}
      aria-valuetext={target ? `${target}%` : moved ? "松手折叠" : "已折叠"}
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
        if (!e.isPrimary || e.button !== 0 || grab) return;
        const width = root.current!.clientWidth - handleWidth;
        if (width <= 0) return;
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        const origin = root.current!.firstElementChild!.getBoundingClientRect().width * 100 / width;
        setGrab({ pointer: e.pointerId, start: e.clientX, origin, width, percent: origin });
      }}
      onPointerMove={e => {
        if (grab?.pointer === e.pointerId)
          setGrab({ ...grab, percent: ratio(e.clientX) });
      }}
      onPointerUp={e => {
        if (grab?.pointer !== e.pointerId) return;
        const end = ratio(e.clientX);
        const next = landing(end);
        setGrab(null);
        if (end !== grab.origin && next !== value) onChange(next);
      }}
      onPointerCancel={e => { if (grab?.pointer === e.pointerId) setGrab(null); }}
      onLostPointerCapture={e => { if (grab?.pointer === e.pointerId) setGrab(null); }}
    >
      {moved && <span aria-hidden data-edge={target === 0}>
        {target === 0 ? "松手折叠" : target === 50 ? "等分" : `${target}%`}
      </span>}
    </div>
    <div>{second}</div>
  </div>;
}
