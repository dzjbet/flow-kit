"use client";
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { FlowButton } from "./index.js";
import { FlowInput } from "./input.js";
import { FlowSlider } from "./slider.js";
import { FlowPopover } from "./popover.js";
import { FlowProvider, useFlow, useFlowSettings, type FlowSize } from "./provider.js";
import { WheelPicker } from "./wheel.js";

type PickerProps = { size?: FlowSize; label: string; value: string; onChange: (value: string) => void };

const marks = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const hours = marks.slice(0, 24);

function PickerActions({ cancel, confirm, disabled }: {
  cancel: () => void; confirm: () => void; disabled?: boolean;
}) {
  const en = useFlowSettings().locale === "en-US";
  return <div className="fk-modal-actions">
    <FlowButton variant="secondary" onClick={cancel}>{en ? "Cancel" : "取消"}</FlowButton>
    <FlowButton disabled={disabled} onClick={confirm}>{en ? "Confirm" : "确定"}</FlowButton>
  </div>;
}

type DraftProps = { value: string; cancel: () => void; confirm: (draft: string) => void };

function DraftPicker({ label, value, onChange, render, swatch, size }: PickerProps & {
  render: (props: DraftProps) => ReactNode; swatch?: ReactNode;
}) {
  const [open, toggle] = useState(false);
  const [session, restart] = useState(0);
  const { size: inherited } = useFlowSettings();
  return <FlowPopover triggerSize={size} label={label} trigger={<>{swatch}{label} · {value}</>} open={open}
    onChange={next => {
      // Reset only the editor when reversing an exit, including pending wheel gestures.
      if (next) restart(n => n + 1);
      toggle(next);
    }}>
    <FlowProvider key={`${session}:${value}`} size={size ?? inherited}>
      {render({ value, cancel: () => toggle(false), confirm: draft => {
        toggle(false);
        if (draft !== value) onChange(draft);
      } })}
    </FlowProvider>
  </FlowPopover>;
}

export type FlowTimeProps = PickerProps & {
  /** 24-hour HH:mm (default) or HH:mm:ss. */
  precision?: "minute" | "second";
  /** Wrap each column independently, without carrying into another column. */
  loop?: boolean;
};

function checkTime(value: string, precision: FlowTimeProps["precision"]) {
  const seconds = precision === "second";
  if (value.length !== (seconds ? 8 : 5) || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value))
    throw new RangeError(`Expected a 24-hour ${seconds ? "HH:mm:ss" : "HH:mm"} value.`);
}

/** Controlled inline editor. The host owns the draft and confirmation UI. */
export function FlowTimeWheel(props: FlowTimeProps) {
  const { defaults, locale } = useFlowSettings();
  const { label, value, onChange, precision = defaults.timePicker?.precision, loop = defaults.timePicker?.loop } = props;
  const labels = locale === "en-US" ? ["Hours", "Minutes", "Seconds"] : ["小时", "分钟", "秒"];
  checkTime(value, precision);
  const parts = value.split(":");
  return <div className="fk-time" role="group" aria-label={label} data-seconds={precision === "second"}>
    {parts.map((part, i) => <Fragment key={i}>
      {i > 0 && <b aria-hidden>:</b>}
      <WheelPicker size={props.size} kinetic loop={loop} label={labels[i]}
        items={i === 0 ? hours : marks} value={Number(part)}
        onChange={next => onChange(parts.map((text, j) => j === i ? marks[next] : text).join(":"))} />
    </Fragment>)}
  </div>;
}

function TimeDraft({ value, cancel, confirm, ...options }: DraftProps & Omit<FlowTimeProps, "value" | "onChange">) {
  const [draft, edit] = useState(value);
  const en = useFlowSettings().locale === "en-US";
  return <>
    <div onKeyDown={e => {
      if (e.key === "Escape") { e.stopPropagation(); cancel(); }
    }}>
      <div className="fk-time-readout">
        {options.precision !== "second" && <span>{en ? "h" : "时"}</span>}
        <strong>{draft}</strong>
        {options.precision !== "second" && <span>{en ? "min" : "分"}</span>}
      </div>
      <FlowTimeWheel {...options} value={draft} onChange={edit} />
    </div>
    <PickerActions cancel={cancel} confirm={() => confirm(draft)} />
  </>;
}

export function FlowTimePicker({ precision: explicit, loop, ...props }: FlowTimeProps) {
  const { defaults } = useFlowSettings();
  const precision = explicit ?? defaults.timePicker?.precision;
  checkTime(props.value, precision);
  return <DraftPicker {...props} render={draft =>
    <TimeDraft {...draft} label={props.label} precision={precision} loop={loop} />} />;
}

const hex = /^#[0-9a-f]{6}$/i;

function ColorDraft({ value, cancel, confirm }: DraftProps) {
  const en = useFlowSettings().locale === "en-US";
  const [draft, edit] = useState(value);
  const valid = hex.test(draft);
  const color = valid ? draft : value;
  return <>
    <div className="fk-color-preview" aria-hidden>
      <span style={{ backgroundColor: value }} /><span style={{ backgroundColor: color }} />
    </div>
    <FlowInput label="HEX" value={draft} onChange={edit} spellCheck={false}
      error={valid ? undefined : en ? "Enter # followed by six hex digits" : "请输入 # 加六位十六进制数字"} />
    {(en ? ["Red", "Green", "Blue"] : ["红", "绿", "蓝"]).map((label, i) => {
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
  return <DraftPicker {...props} value={props.value.toUpperCase()} render={draft => <ColorDraft {...draft} />}
    swatch={<span className="fk-color-chip" aria-hidden style={{ backgroundColor: props.value }} />} />;
}

// Calendar arithmetic uses UTC throughout; values are civil dates, never instants.
function validDate(value: string) {
  return /^\d{4}-\d\d-\d\d$/.test(value) && !value.startsWith("0000") &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}

type Bounds = {
  min?: string;
  max?: string;
  /** Applied to individual choices, including each endpoint of a range. */
  disabledDate?: (date: string) => boolean;
  shortcuts?: readonly { label: string; date: string }[];
};
type RangeProps = Bounds & { size?: FlowSize; label: string; value: readonly [string, string]; onChange: (dates: [string, string]) => void };
type CalendarProps = (PickerProps & Bounds & { range?: false }) | (RangeProps & { range: true });

export function FlowCalendar(props: CalendarProps) {
  return <Calendar {...props} inline />;
}

export function FlowDatePicker(props: PickerProps & Bounds) {
  return <Calendar {...props} range={false} />;
}

export function FlowDateRangePicker(props: RangeProps) {
  return <Calendar {...props} range />;
}

function Calendar(props: CalendarProps & { inline?: boolean }) {
  const { label, min = "0001-01-01", max = "9999-12-31", disabledDate, shortcuts, inline } = props;
  const [value, end] = props.range ? props.value : [props.value, props.value];
  const [start, begin] = useState<string | null>(null);
  const [cursor, move] = useState<string | null>(null);
  const [hover, preview] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const { transition, en, size: inherited } = useFlow("FlowSelector");
  const size = props.size ?? inherited;
  useLayoutEffect(() => {
    const focus = document.activeElement;
    if ((cursor || inline) && grid.current && ((!inline && focus === document.body) || grid.current.contains(focus) ||
        focus === grid.current.parentElement))
      (grid.current.querySelector<HTMLButtonElement>("button[tabindex='0']") ?? grid.current).focus();
  }, [cursor, min, max, inline]);
  if (![value, end, min, max].every(validDate) || value < min || value > end || end > max)
    throw new RangeError("Expected ordered YYYY-MM-DD dates within min and max.");

  const clamp = (date: string) => date < min ? min : date > max ? max : date;
  const blocked = (date: string) => date < min || date > max || !!disabledDate?.(date);
  const active = clamp(cursor ?? value);
  const month = active.slice(0, 7);
  const first = new Date(`${month}-01`);
  const offset = (first.getUTCDay() + 6) % 7;
  const last = new Date(first);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  const dates = Array.from({ length: last.getUTCDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
  const focusDate = blocked(active) ? dates.find(date => !blocked(date)) : active;
  const day = Number((focusDate ?? active).slice(-2));
  const index = hover ?? offset + day - 1;
  const target = `${month}-${String(index - offset + 1).padStart(2, "0")}`;
  const anchor = start && !blocked(start) ? start : null;
  const [low, high] = anchor ? [anchor, target].sort() : [value, end];
  function navigate(days: number, months = 0) {
    const next = new Date(focusDate ?? active);
    if (months) {
      next.setUTCMonth(next.getUTCMonth() + months + 1, 0);
      next.setUTCDate(Math.min(day, next.getUTCDate()));
    } else next.setUTCDate(day + days);
    preview(null);
    const target = next.getUTCFullYear() > 9999 ? max : clamp(next.toISOString().slice(0, 10));
    // Keep navigation bounded even when a host disables an entire month.
    if (disabledDate && blocked(target) && days) {
      const direction = Math.sign(days);
      const scan = new Date(target);
      for (let i = 0; i < 31; i++) {
        scan.setUTCDate(scan.getUTCDate() + direction);
        if (scan.getUTCFullYear() > 9999 || scan.getUTCFullYear() < 1) break;
        const date = scan.toISOString().slice(0, 10);
        if (date < min || date > max) break;
        if (!blocked(date)) { move(date); return; }
      }
      return;
    }
    move(target);
  }
  function toggle(open: boolean) {
    begin(null);
    preview(null);
    move(open ? value : null);
  }
  function choose(date: string) {
    if (blocked(date)) return;
    if (props.range) {
      if (!anchor) { begin(date); move(date); return; }
      const pair: [string, string] = anchor < date ? [anchor, date] : [date, anchor];
      if (pair[0] !== value || pair[1] !== end) props.onChange(pair);
    } else if (date !== value) props.onChange(date);
    toggle(false);
  }
  const trigger = props.range ? `${label} · ${value} – ${end}` : `${label} · ${value}`;
  const content = <>
    {shortcuts?.map(item => <FlowButton key={item.label} size={size} variant="secondary"
      disabled={!validDate(item.date) || blocked(item.date)} onClick={() => choose(item.date)}>{item.label}</FlowButton>)}
    {props.range && <div className="fk-date-status" role="status">{en ?
      anchor ? `From ${anchor} · Choose end date` : "Choose start date" :
      anchor ? `起点 ${anchor} · 请选择终点` : "请选择起点"}</div>}
    <div className="fk-calendar-head">
      <FlowButton size={size} iconOnly variant="ghost" aria-label={en ? "Previous month" : "上个月"} disabled={month === min.slice(0, 7)}
        onClick={() => navigate(0, -1)}>‹</FlowButton>
      <strong aria-live="polite">{month}</strong>
      <FlowButton size={size} iconOnly variant="ghost" aria-label={en ? "Next month" : "下个月"} disabled={month === max.slice(0, 7)}
        onClick={() => navigate(0, 1)}>›</FlowButton>
    </div>
    <div className="fk-week" aria-hidden>{(en ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] :
      [..."一二三四五六日"]).map(d => <span key={d}>{d}</span>)}</div>
    <div ref={grid} className="fk-calendar" data-flow-size={size} tabIndex={-1} onPointerLeave={() => preview(null)}
      onKeyDown={e => {
        const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
        if (e.key === "Home" || e.key === "End") {
          preview(null);
          const ordered = e.key === "Home" ? dates : [...dates].reverse();
          move(ordered.find(date => !blocked(date)) ?? active);
        } else if (e.key === "PageUp" || e.key === "PageDown") navigate(0, e.key === "PageUp" ? -1 : 1);
        else if (Object.hasOwn(delta, e.key)) navigate(delta[e.key]);
        else return;
        e.preventDefault();
      }}>
      <motion.span aria-hidden initial={false} transition={transition}
        animate={{ x: `${index % 7 * 100}%`, y: `${Math.floor(index / 7) * 100}%` }} />
      {dates.map((date, i) => {
        return <button key={i} type="button" aria-label={date} aria-pressed={date === value || date === end}
          data-band={props.range && date >= low && date <= high} data-anchor={date === anchor}
          style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
          tabIndex={date === focusDate ? 0 : -1} disabled={blocked(date)}
          onPointerEnter={e => {
            if (e.pointerType === "mouse") preview(e.currentTarget.disabled ? null : offset + i);
          }}
          onClick={() => choose(date)}>{i + 1}</button>;
      })}
    </div>
  </>;
  if (inline) return <div role="group" aria-label={label} className="fk-inline-calendar"
    onKeyDown={e => {
      if (e.key === "Escape" && (anchor || cursor)) {
        e.stopPropagation();
        e.preventDefault();
        toggle(false);
      }
    }}>{content}</div>;
  return <FlowPopover triggerSize={size} label={label} trigger={trigger} open={cursor !== null} onChange={toggle}>{content}</FlowPopover>;
}
