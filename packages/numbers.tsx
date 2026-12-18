"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";
import { usePreview } from "./preview.js";

type Scale = { label: string; size?: FlowSize; min?: number; max?: number; step?: number; disabled?: boolean };
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

// Count steps as integers so fractional increments never accumulate rounding errors.
function scale(min: number, max: number, step: number) {
  const digits = Math.max(...[min, max, step].map(n => {
    const [base, exponent] = String(n).split("e");
    return (base.split(".")[1]?.length ?? 0) - Number(exponent ?? 0);
  }), 0);
  const factor = 10 ** digits;
  const [first, last, unit] = [min, max, step].map(n => Math.round(n * factor));
  const count = (last - first) / unit;
  if (![first, last, unit, last - first, count].every(Number.isSafeInteger) || count <= 0 || unit <= 0)
    throw new RangeError("Expected an increasing range divisible by a positive step.");
  const at = (i: number) => (first + clamp(Math.round(i), 0, count) * unit) / factor;
  const index = (n: number) => Math.round((n * factor - first) / unit);
  return { at, index, count };
}

type NumberProps = Scale & {
  wheel?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  precision?: number;
  format?: (value: number) => string;
} & ({ allowEmpty: true; value: number | null; onChange: (value: number | null) => void } |
  { allowEmpty?: false; value: number; onChange: (value: number) => void });

export function FlowNumberField(props: NumberProps) {
  const { reduced, transition, defaults, en, size } = useFlow("FlowSlider");
  const { label, value, onChange, min = 0, max = 100, step = 1, disabled, wheel = defaults.numberField?.wheel ?? false,
    precision, format, prefix, suffix } = props;
  if (precision !== undefined && (!Number.isInteger(precision) || precision < 0 || precision > 100))
    throw new RangeError("precision must be an integer between 0 and 100.");
  const { at, index, count } = scale(min, max, step);
  const input = useRef<HTMLInputElement>(null);
  const previous = useRef<HTMLSpanElement>(null);
  const offset = useMotionValue(0);
  const y = useTransform(() => `${offset.get()}%`);
  const scroll = useRef({ pixels: 0, time: 0 });
  const [draft, edit] = useState<string | null>(null);
  const [focused, focus] = useState(false);
  const source = `${value}:${min}:${max}:${step}:${disabled}`;
  useLayoutEffect(() => edit(null), [source]);
  function commit(n: number) {
    edit(null);
    if (!disabled && n !== value && at(index(n)) === n) onChange(n);
  }
  const { preview, start, events } = usePreview(source, commit);
  const parsed = draft === null ? value : props.allowEmpty && !draft.trim() ? null :
    /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(draft.trim()) ? Number(draft) : NaN;
  const valid = parsed === null || at(index(parsed)) === parsed;
  const base = index((valid ? parsed : value) ?? min);
  function submit() {
    if (parsed !== null) commit(parsed);
    else {
      edit(null);
      if (props.allowEmpty && value !== null && !disabled) props.onChange(null);
    }
  }
  const display = value === null ? "" : focused ? value :
    format ? format(value) : precision !== undefined ? value.toFixed(precision) : value;
  useLayoutEffect(() => {
    if (!wheel || disabled || preview !== null) {
      scroll.current.pixels = 0;
      offset.jump(0);
      return;
    }
    const node = input.current!;
    function reset() {
      scroll.current.pixels = 0;
      offset.jump(0);
    }
    function adjust(e: WheelEvent) {
      if (document.activeElement !== node || !e.deltaY || e.ctrlKey || !e.cancelable) return;
      e.preventDefault();
      const buffer = scroll.current;
      if (e.timeStamp - buffer.time > 160 || buffer.pixels * e.deltaY < 0) buffer.pixels = 0;
      buffer.time = e.timeStamp;
      // A line/page event is a detent; accumulate fine trackpad deltas without extra inertia.
      const tick = 48;
      buffer.pixels += e.deltaMode ? Math.sign(e.deltaY) * tick : clamp(e.deltaY, -tick, tick);
      const steps = Math.trunc(buffer.pixels / tick);
      buffer.pixels -= steps * tick;
      const next = parsed === null ? min : at(base - steps);
      if (!reduced && steps && next !== at(base)) {
        // Keep the hit area still and roll the outgoing value past the new one.
        const old = previous.current!;
        old.textContent = node.value;
        old.style.top = `${-steps * 100}%`;
        offset.jump(steps * 100);
        animate(offset, 0, transition);
      } else if (!reduced && Math.abs(offset.get()) < 10) {
        animate(offset, 0, { ...transition, velocity: -clamp(e.deltaY * 15, -300, 300) });
      }
      if (steps && (parsed !== null || steps < 0)) commit(next);
    }
    const viewport = node.parentElement!;
    viewport.addEventListener("wheel", adjust, { passive: false });
    node.addEventListener("blur", reset);
    window.addEventListener("blur", reset);
    return () => {
      viewport.removeEventListener("wheel", adjust);
      node.removeEventListener("blur", reset);
      window.removeEventListener("blur", reset);
    };
  }, [wheel, disabled, preview, base, parsed, source, onChange, reduced, transition, offset]);
  return <div className="fk-number" data-flow-size={props.size ?? size} data-active={preview !== null}>
    <span aria-hidden className="fk-scrub" {...events} onPointerDown={e => {
      if (disabled || parsed === null) return;
      e.preventDefault();
      const x = e.clientX;
      start(e, p => at(base + (p.clientX - x) / 8));
    }}>↔ {label}</span>
    <div className="fk-stepper">
      <button type="button" aria-label={`${en ? "Decrease " : "减少"}${label}`} disabled={disabled || base <= 0 || preview !== null}
        onPointerDown={e => e.preventDefault()} onClick={() => commit(at(base - 1))}>−</button>
      {prefix}
      <div className="fk-number-viewport">
      <motion.span ref={previous} aria-hidden style={{ y }} />
      <motion.input ref={input} style={{ y }} role="spinbutton" aria-label={label} inputMode="decimal" disabled={disabled}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={preview ?? (valid ? parsed : value) ?? undefined}
        aria-valuetext={!focused && typeof display === "string" && display ? display : undefined}
        aria-invalid={!valid} value={preview ?? draft ?? display} readOnly={preview !== null}
        onFocus={() => focus(true)}
        onChange={e => edit(e.target.value)}
        onBlur={() => { focus(false); if (draft !== null && preview === null) submit(); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing || preview !== null) return;
          if (parsed === null && e.key === "ArrowDown") { e.preventDefault(); return; }
          const keys = { ArrowUp: parsed === null ? 0 : base + 1, ArrowDown: base - 1, Home: 0, End: count };
          if (Object.hasOwn(keys, e.key)) commit(at(keys[e.key as keyof typeof keys]));
          else if (e.key === "Enter") submit();
          else if (e.key === "Escape" && draft !== null) { edit(null); e.stopPropagation(); }
          else return;
          e.preventDefault();
        }} />
      </div>
      <button type="button" aria-label={`${en ? "Increase " : "增加"}${label}`} disabled={disabled || base >= count || preview !== null}
        onPointerDown={e => e.preventDefault()} onClick={() => commit(parsed === null ? min : at(base + 1))}>+</button>
      {suffix}
    </div>
  </div>;
}

type Pair = [number, number];
export function FlowRangeSlider({ label, value, onChange, min = 0, max = 100, step = 1, disabled, size }: Scale & {
  value: readonly [number, number];
  onChange: (value: Pair) => void;
}) {
  const { at, index, count } = scale(min, max, step);
  const { reduced, transition, en, size: inherited } = useFlow("FlowSlider");
  const [low, high] = value.map(index);
  function commit([a, b]: Pair) {
    if (!disabled && (low !== a || high !== b)) onChange([at(a), at(b)]);
  }
  const { preview, start, events } = usePreview<{ grip: string; ticks: Pair }>(
    `${value}:${min}:${max}:${step}:${disabled}`, result => commit(result.ticks));
  const [a, b] = preview?.ticks ?? [low, high];
  const left = useMotionValue(100 * low / count);
  const right = useMotionValue(100 * high / count);
  const fromLeft = useTransform(() => `${clamp(left.get(), 0, 100)}%`);
  const fromRight = useTransform(() => `${clamp(right.get(), 0, 100)}%`);
  const inset = useTransform(() => `${100 - clamp(right.get(), 0, 100)}%`);
  const dragging = preview !== null;
  useLayoutEffect(() => {
    if (dragging) return;
    if (reduced) {
      left.jump(100 * low / count);
      right.jump(100 * high / count);
    } else {
      animate(left, 100 * low / count, transition);
      animate(right, 100 * high / count, transition);
    }
  }, [dragging, reduced, low, high, count, left, right, transition]);
  const change = (upper: boolean, n: number): Pair => upper
    ? [low, clamp(n, low, count)] : [clamp(n, 0, high), high];
  return <div className="fk-range" data-flow-size={size ?? inherited} role="group" aria-label={label} aria-disabled={disabled}>
    <div>{label}<strong>{at(a)} – {at(b)}</strong></div>
    <div className="fk-range-rail" data-grip={preview?.grip} {...events} onPointerDown={e => {
      if (disabled || preview || !e.isPrimary || e.button !== 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX;
      const pos = (x - rect.left) / rect.width * count;
      const part = (e.target as HTMLElement).closest<HTMLElement>("[data-part]")?.dataset.part;
      const upper = part === "high" || (!part && pos >= (low + high) / 2);
      start(e, p => {
        const delta = (p.clientX - x) / rect.width * count;
        if (part === "band") {
          const shift = clamp(delta, -low, count - high);
          left.jump(100 * (low + shift) / count);
          right.jump(100 * (high + shift) / count);
          const ticks = Math.round(shift);
          return { grip: "band", ticks: [low + ticks, high + ticks] };
        }
        const movingHigh = part && low === high ? delta > 0 : upper;
        const origin = movingHigh ? high : low;
        const [l, r] = change(movingHigh, (part ? origin : pos) + delta);
        left.jump(100 * l / count);
        right.jump(100 * r / count);
        return { grip: movingHigh ? "high" : "low", ticks: [Math.round(l), Math.round(r)] };
      });
    }}>
      <motion.div data-part="band" style={{ left: fromLeft, right: inset }} />
      {[a, b].map((n, i) => {
        const upper = i === 1;
        const held = preview?.grip === "band" || preview?.grip === (upper ? "high" : "low");
        const from = upper ? a : 0, to = upper ? count : b;
        return <motion.button type="button" key={i} role="slider" disabled={disabled}
          data-part={upper ? "high" : "low"} aria-label={`${label}${en ? upper ? " maximum" : " minimum" : upper ? "上限" : "下限"}`}
          aria-valuemin={at(from)} aria-valuemax={at(to)} aria-valuenow={at(n)}
          style={{ left: upper ? fromRight : fromLeft, zIndex: held ? 3 : !upper && b === count ? 2 : 1 }}
          data-held={!!held} initial={false} transition={transition}
          animate={{ scale: held && !reduced ? 1.22 : 1 }}
          whileHover={disabled || reduced || preview ? undefined : { scale: 1.1 }}
          onKeyDown={e => {
            if (preview) return;
            const keys = { ArrowLeft: n - 1, ArrowDown: n - 1, ArrowRight: n + 1, ArrowUp: n + 1, Home: from, End: to };
            if (!Object.hasOwn(keys, e.key)) return;
            e.preventDefault();
            commit(change(upper, keys[e.key as keyof typeof keys]));
          }} />;
      })}
    </div>
  </div>;
}
