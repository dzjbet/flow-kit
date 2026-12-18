"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { usePreview } from "./preview.js";
import { useFlow, type FlowSize } from "./provider.js";

const handleWidth = 18;
const snapRadius = 4;

function landing(percent: number) {
  if (percent < 12) return 0;
  if (Math.abs(percent - 50) <= snapRadius) return 50;
  return Math.max(20, Math.round(percent));
}

export function SplitPane({ first, second, value, onChange, label, size }: {
  size?: FlowSize;
  first: ReactNode;
  second: ReactNode;
  value: number;
  onChange: (percent: number) => void;
  label: string;
}) {
  const { transition, reduced, en, size: inherited } = useFlow("SplitPane");
  const collapse = en ? "Release to collapse" : "松手折叠";
  const root = useRef<HTMLDivElement>(null);
  const percent = useMotionValue(value);
  const strain = useMotionValue(0);
  const width = useTransform(() => {
    const p = Math.max(0, Math.min(80, percent.get()));
    return `calc(${p}% - ${p * handleWidth / 100}px)`;
  });
  const { preview, start, events } = usePreview<number>(String(value), next => {
    if (next !== value) onChange(next);
  });
  const dragging = preview !== null;
  const target = preview ?? value;
  useLayoutEffect(() => {
    if (dragging) return;
    if (reduced) strain.jump(0);
    else animate(strain, 0, transition);
    if (reduced) percent.jump(value);
    else animate(percent, value, transition);
  }, [dragging, value, reduced, transition, percent, strain]);
  return <div className="fk-split" data-flow-size={size ?? inherited} ref={root} data-dragging={dragging}>
    <motion.div inert={value === 0} style={{ width }}>{first}</motion.div>
    <motion.div role="separator" tabIndex={0} aria-orientation="vertical" aria-label={label}
      style={{ flexBasis: handleWidth, "--fk-strain": strain } as import("react").CSSProperties}
      aria-valuemin={0} aria-valuemax={80} aria-valuenow={target}
      aria-valuetext={target ? `${target}%` : dragging ? collapse : en ? "Collapsed" : "已折叠"}
      onKeyDown={e => {
        if (dragging) return;
        if (e.key === "ArrowLeft") onChange(value <= 20 ? 0 : value - 1);
        else if (e.key === "ArrowRight") onChange(value === 0 ? 20 : Math.min(value + 1, 80));
        else if (e.key === "Home") onChange(0);
        else if (e.key === "End") onChange(80);
        else if (e.key === "Enter") onChange(value ? 0 : 50);
        else return;
        e.preventDefault();
      }}
      {...events}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0 || dragging) return;
        const space = root.current!.clientWidth - handleWidth;
        if (space <= 0) return;
        e.currentTarget.focus({ preventScroll: true });
        const origin = root.current!.firstElementChild!.getBoundingClientRect().width * 100 / space;
        const x = e.clientX;
        start(e, p => {
          const requested = origin + (p.clientX - x) * 100 / space;
          const raw = Math.max(0, Math.min(80, requested));
          strain.jump(reduced ? 0 : 4 * Math.tanh((requested - raw) / 6));
          const next = raw === origin ? value : landing(raw);
          // Track pixels directly; only the rounded landing label needs a render.
          const t = (raw - 50) / snapRadius;
          percent.jump(p.clientX !== x && Math.abs(t) <= 1 ? 50 + snapRadius * t ** 3 * (2 - t ** 2) : raw);
          return next;
        });
      }}
    >
      {dragging && <span aria-hidden data-edge={target === 0}>
          {target === 0 ? collapse : target === 50 ? en ? "Equal" : "等分" : `${target}%`}
      </span>}
    </motion.div>
    <div>{second}</div>
  </div>;
}
