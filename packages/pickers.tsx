"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { FlowButton } from "./index.js";
import { FlowInput } from "./input.js";
import { FlowSlider } from "./slider.js";
import { FlowPopover } from "./popover.js";
import { useFlow } from "./provider.js";
import { WheelPicker } from "./wheel.js";

type PickerProps = { label: string; value: string; onChange: (value: string) => void };

const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const hours = minutes.slice(0, 24);

function PickerActions({ cancel, confirm, disabled }: {
  cancel: () => void; confirm: () => void; disabled?: boolean;
}) {
  return <div className="fk-modal-actions">
    <FlowButton size="small" variant="secondary" onClick={cancel}>取消</FlowButton>
    <FlowButton size="small" disabled={disabled} onClick={confirm}>确定</FlowButton>
  </div>;
}

type DraftProps = { value: string; cancel: () => void; confirm: (draft: string) => void };

function DraftPicker({ label, value, onChange, editor: Editor, swatch }: PickerProps & {
  editor: (props: DraftProps) => ReactNode; swatch?: ReactNode;
}) {
  const [open, toggle] = useState(false);
  const [session, restart] = useState(0);
  return <FlowPopover label={label} trigger={<>{swatch}{label} · {value}</>} open={open}
    onChange={next => {
      // Reset only the editor when reversing an exit, including pending wheel gestures.
      if (next) restart(n => n + 1);
      toggle(next);
    }}>
    <Editor key={`${session}:${value}`} value={value} cancel={() => toggle(false)} confirm={draft => {
      toggle(false);
      if (draft !== value) onChange(draft);
    }} />
  </FlowPopover>;
}

function TimeDraft({ value, cancel, confirm }: DraftProps) {
  const [hour, setHour] = useState(Number(value.slice(0, 2)));
  const [minute, setMinute] = useState(Number(value.slice(3)));
  const draft = `${hours[hour]}:${minutes[minute]}`;
  return <>
    <div className="fk-time" onKeyDown={e => {
      // WheelPicker handles Escape locally to stop a gesture; discard both columns too.
      if (e.key === "Escape") { e.stopPropagation(); cancel(); }
    }}>
      <span>时</span><strong>{draft}</strong><span>分</span>
      <WheelPicker kinetic label="小时" items={hours} value={hour} onChange={setHour} />
      <b aria-hidden>:</b>
      <WheelPicker kinetic label="分钟" items={minutes} value={minute} onChange={setMinute} />
    </div>
    <PickerActions cancel={cancel} confirm={() => confirm(draft)} />
  </>;
}

export function FlowTimePicker(props: PickerProps) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(props.value))
    throw new RangeError("FlowTimePicker requires a 24-hour HH:mm value.");
  return <DraftPicker {...props} editor={TimeDraft} />;
}

const hex = /^#[0-9a-f]{6}$/i;

function ColorDraft({ value, cancel, confirm }: DraftProps) {
  const [draft, edit] = useState(value);
  const valid = hex.test(draft);
  const color = valid ? draft : value;
  return <>
    <div className="fk-color-preview" aria-hidden>
      <span style={{ backgroundColor: value }} /><span style={{ backgroundColor: color }} />
    </div>
    <FlowInput label="HEX" value={draft} onChange={edit} spellCheck={false}
      error={valid ? undefined : "请输入 # 加六位十六进制数字"} />
    {["红", "绿", "蓝"].map((label, i) => {
      const start = 1 + i * 2;
      const channel = (pair: string) => color.slice(0, start) + pair + color.slice(start + 2);
      const n = parseInt(color.slice(start, start + 2), 16);
      return <div className="fk-color-channel" key={label}>
        <span>{label}</span>
        <div style={{ backgroundImage: `linear-gradient(to right, ${channel("00")}, ${channel("ff")})` }}>
          <FlowSlider label={label} value={n} max={255} snap={false} disabled={!valid}
            onChange={next => edit(channel(next.toString(16).padStart(2, "0")).toUpperCase())} />
        </div>
        <span>{n}</span>
      </div>;
    })}
    <PickerActions cancel={cancel} disabled={!valid} confirm={() => confirm(draft.toUpperCase())} />
  </>;
}

export function FlowColorPicker(props: PickerProps) {
  if (!hex.test(props.value)) throw new RangeError("FlowColorPicker requires a #RRGGBB value.");
  return <DraftPicker {...props} value={props.value.toUpperCase()} editor={ColorDraft}
    swatch={<span className="fk-color-chip" aria-hidden style={{ backgroundColor: props.value }} />} />;
}

// Calendar arithmetic uses UTC throughout; values are civil dates, never instants.
function validDate(value: string) {
  return /^\d{4}-\d\d-\d\d$/.test(value) && !value.startsWith("0000") &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}

type Bounds = { min?: string; max?: string };
type RangeProps = Bounds & { label: string; value: readonly [string, string]; onChange: (dates: [string, string]) => void };

export function FlowDatePicker(props: PickerProps & Bounds) {
  return <Calendar {...props} range={false} />;
}

export function FlowDateRangePicker(props: RangeProps) {
  return <Calendar {...props} range />;
}

function Calendar(props: (PickerProps & Bounds & { range: false }) | (RangeProps & { range: true })) {
  const { label, min = "0001-01-01", max = "9999-12-31" } = props;
  const [value, end] = props.range ? props.value : [props.value, props.value];
  const [start, begin] = useState<string | null>(null);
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
  if (![value, end, min, max].every(validDate) || value < min || value > end || end > max)
    throw new RangeError("Expected ordered YYYY-MM-DD dates within min and max.");

  const clamp = (date: string) => date < min ? min : date > max ? max : date;
  const active = clamp(cursor ?? value);
  const month = active.slice(0, 7);
  const first = new Date(`${month}-01`);
  const offset = (first.getUTCDay() + 6) % 7;
  const day = Number(active.slice(-2));
  const index = hover ?? offset + day - 1;
  const target = `${month}-${String(index - offset + 1).padStart(2, "0")}`;
  const anchor = start && clamp(start) === start ? start : null;
  const [low, high] = anchor ? [anchor, target].sort() : [value, end];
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
    begin(null);
    preview(null);
    move(open ? value : null);
  }
  function choose(date: string) {
    if (props.range) {
      if (!anchor) { begin(date); move(date); return; }
      const pair: [string, string] = anchor < date ? [anchor, date] : [date, anchor];
      if (pair[0] !== value || pair[1] !== end) props.onChange(pair);
    } else if (date !== value) props.onChange(date);
    toggle(false);
  }
  const trigger = props.range ? `${label} · ${value} – ${end}` : `${label} · ${value}`;
  return <FlowPopover label={label} trigger={trigger} open={cursor !== null} onChange={toggle}>
    {props.range && <div className="fk-date-status" role="status">{anchor ? `起点 ${anchor} · 请选择终点` : "请选择起点"}</div>}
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
        return <button key={i} type="button" aria-label={date} aria-pressed={date === value || date === end}
          data-band={props.range && date >= low && date <= high} data-anchor={date === anchor}
          style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
          tabIndex={date === active ? 0 : -1} disabled={date < min || date > max}
          onPointerEnter={e => {
            if (e.pointerType === "mouse") preview(e.currentTarget.disabled ? null : offset + i);
          }}
          onClick={() => choose(date)}>{i + 1}</button>;
      })}
    </div>
  </FlowPopover>;
}
