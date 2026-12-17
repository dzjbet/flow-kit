"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { FlowButton } from "./index.js";
import { FlowPopover } from "./popover.js";
import { useFlow } from "./provider.js";

type PickerProps = { label: string; value: string; onChange: (value: string) => void };

// Calendar arithmetic uses UTC throughout; values are civil dates, never instants.
function validDate(value: string) {
  return /^\d{4}-\d\d-\d\d$/.test(value) && !value.startsWith("0000") &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}

export function FlowDatePicker({ label, value, onChange, min = "0001-01-01", max = "9999-12-31" }:
  PickerProps & { min?: string; max?: string }) {
  const [cursor, move] = useState<string | null>(null);
  const [hover, preview] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const { transition } = useFlow("FlowSelector");
  useLayoutEffect(() => {
    const focus = document.activeElement;
    if (cursor && grid.current && (focus === document.body || grid.current.contains(focus) ||
        focus === grid.current.parentElement))
      grid.current.querySelector<HTMLButtonElement>("button[tabindex='0']")?.focus();
  }, [cursor, min, max]);
  if (![value, min, max].every(validDate) || value < min || value > max)
    throw new RangeError("FlowDatePicker requires YYYY-MM-DD dates with min <= value <= max.");

  const clamp = (date: string) => date < min ? min : date > max ? max : date;
  const active = clamp(cursor ?? value);
  const month = active.slice(0, 7);
  const first = new Date(`${month}-01`);
  const offset = (first.getUTCDay() + 6) % 7;
  const day = Number(active.slice(-2));
  const index = hover ?? offset + day - 1;
  const last = new Date(first);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  function navigate(days: number, months = 0) {
    const next = new Date(active);
    if (months) {
      next.setUTCMonth(next.getUTCMonth() + months + 1, 0);
      next.setUTCDate(Math.min(day, next.getUTCDate()));
    } else next.setUTCDate(day + days);
    preview(null);
    move(next.getUTCFullYear() > 9999 ? max : clamp(next.toISOString().slice(0, 10)));
  }
  function toggle(open: boolean) {
    preview(null);
    move(open ? value : null);
  }
  return <FlowPopover label={label} trigger={`${label} · ${value}`} open={cursor !== null} onChange={toggle}>
    <div className="fk-calendar-head">
      <FlowButton size="small" variant="ghost" aria-label="上个月" disabled={month === min.slice(0, 7)}
        onClick={() => navigate(0, -1)}>‹</FlowButton>
      <strong aria-live="polite">{month}</strong>
      <FlowButton size="small" variant="ghost" aria-label="下个月" disabled={month === max.slice(0, 7)}
        onClick={() => navigate(0, 1)}>›</FlowButton>
    </div>
    <div className="fk-week" aria-hidden>{[..."一二三四五六日"].map(d => <span key={d}>{d}</span>)}</div>
    <div ref={grid} className="fk-calendar" onPointerLeave={() => preview(null)}
      onKeyDown={e => {
        const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
          Home: 1 - day, End: last.getUTCDate() - day };
        if (e.key === "PageUp" || e.key === "PageDown") navigate(0, e.key === "PageUp" ? -1 : 1);
        else if (Object.hasOwn(delta, e.key)) navigate(delta[e.key]);
        else return;
        e.preventDefault();
      }}>
      <motion.span aria-hidden initial={false} transition={transition}
        animate={{ x: `${index % 7 * 100}%`, y: `${Math.floor(index / 7) * 100}%` }} />
      {Array.from({ length: last.getUTCDate() }, (_, i) => {
        const date = `${month}-${String(i + 1).padStart(2, "0")}`;
        return <button key={i} type="button" aria-label={date} aria-pressed={date === value}
          style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
          tabIndex={date === active ? 0 : -1} disabled={date < min || date > max}
          onPointerEnter={e => {
            if (e.pointerType === "mouse") preview(e.currentTarget.disabled ? null : offset + i);
          }}
          onClick={() => { toggle(false); if (date !== value) onChange(date); }}>{i + 1}</button>;
      })}
    </div>
  </FlowPopover>;
}
