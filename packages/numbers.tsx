"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";
import { usePreview } from "./preview.js";

type Scale = { label: string; min?: number; max?: number; step?: number; disabled?: boolean };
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

export function FlowNumberField({ label, value, onChange, min = 0, max = 100, step = 1, disabled, wheel = false }: Scale & {
  value: number;
  onChange: (value: number) => void;
  wheel?: boolean;
}) {
  const { at, index, count } = scale(min, max, step);
  const input = useRef<HTMLInputElement>(null);
  const [draft, edit] = useState<string | null>(null);
  const source = `${value}:${min}:${max}:${step}:${disabled}`;
  useLayoutEffect(() => edit(null), [source]);
  function commit(n: number) {
    edit(null);
    if (!disabled && n !== value && at(index(n)) === n) onChange(n);
  }
  const { preview, start, events } = usePreview(source, commit);
  const parsed = draft === null ? value : /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(draft.trim()) ? Number(draft) : NaN;
  const valid = at(index(parsed)) === parsed;
  const base = index(valid ? parsed : value);
  useLayoutEffect(() => {
    if (!wheel || disabled || preview !== null) return;
    const node = input.current!;
    function adjust(e: WheelEvent) {
      if (document.activeElement !== node || !e.deltaY || e.ctrlKey || !e.cancelable) return;
      e.preventDefault();
      commit(at(base - Math.sign(e.deltaY)));
    }
    node.addEventListener("wheel", adjust, { passive: false });
    return () => node.removeEventListener("wheel", adjust);
  }, [wheel, disabled, preview, base, source, onChange]);
  return <div className="fk-number" data-active={preview !== null}>
    <span aria-hidden className="fk-scrub" {...events} onPointerDown={e => {
      if (disabled) return;
      e.preventDefault();
      const x = e.clientX;
      start(e, p => at(base + (p.clientX - x) / 8));
    }}>↔ {label}</span>
    <div className="fk-stepper">
      <button type="button" aria-label={`减少${label}`} disabled={disabled || base <= 0 || preview !== null}
        onPointerDown={e => e.preventDefault()} onClick={() => commit(at(base - 1))}>−</button>
      <input ref={input} role="spinbutton" aria-label={label} inputMode="decimal" disabled={disabled}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={preview ?? (valid ? parsed : value)}
        aria-invalid={!valid} value={preview ?? draft ?? value} readOnly={preview !== null}
        onChange={e => edit(e.target.value)}
        onBlur={() => { if (draft !== null && preview === null) commit(parsed); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing || preview !== null) return;
          const keys = { ArrowUp: base + 1, ArrowDown: base - 1, Home: 0, End: count };
          if (Object.hasOwn(keys, e.key)) commit(at(keys[e.key as keyof typeof keys]));
          else if (e.key === "Enter") commit(parsed);
          else if (e.key === "Escape" && draft !== null) { edit(null); e.stopPropagation(); }
          else return;
          e.preventDefault();
        }} />
      <button type="button" aria-label={`增加${label}`} disabled={disabled || base >= count || preview !== null}
        onPointerDown={e => e.preventDefault()} onClick={() => commit(at(base + 1))}>+</button>
    </div>
  </div>;
}

type Pair = [number, number];
export function FlowRangeSlider({ label, value, onChange, min = 0, max = 100, step = 1, disabled }: Scale & {
  value: readonly [number, number];
  onChange: (value: Pair) => void;
}) {
  const { at, index, count } = scale(min, max, step);
  const { reduced, transition } = useFlow("FlowSlider");
  const [low, high] = value.map(index);
  function commit([a, b]: Pair) {
    if (!disabled && (low !== a || high !== b)) onChange([at(a), at(b)]);
  }
  const { preview, start, events } = usePreview(`${value}:${min}:${max}:${step}:${disabled}`, commit);
  const [a, b] = preview ?? [low, high];
  const percent = (n: number) => `${100 * n / count}%`;
  const follow = preview ? { duration: 0 } : transition;
  const change = (upper: boolean, n: number): Pair => upper
    ? [low, clamp(n, low, count)] : [clamp(n, 0, high), high];
  return <div className="fk-range" role="group" aria-label={label} aria-disabled={disabled}>
    <div>{label}<strong>{at(a)} – {at(b)}</strong></div>
    <div className="fk-range-rail" {...events} onPointerDown={e => {
      if (disabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX;
      const pos = (x - rect.left) / rect.width * count;
      const part = (e.target as HTMLElement).closest<HTMLElement>("[data-part]")?.dataset.part;
      const upper = part === "high" || (!part && pos >= (low + high) / 2);
      start(e, p => {
        const delta = Math.round((p.clientX - x) / rect.width * count);
        if (part === "band") {
          const shift = clamp(delta, -low, count - high);
          return [low + shift, high + shift];
        }
        if (part && low === high) return change(delta > 0, low + delta);
        return change(upper, part ? (upper ? high : low) + delta : Math.round((p.clientX - rect.left) / rect.width * count));
      });
    }}>
      <motion.div data-part="band" initial={false} transition={follow}
        animate={{ left: percent(a), width: percent(b - a) }} />
      {[a, b].map((n, i) => {
        const upper = i === 1;
        const from = upper ? a : 0, to = upper ? count : b;
        return <motion.button type="button" key={i} role="slider" disabled={disabled}
          data-part={upper ? "high" : "low"} aria-label={`${label}${upper ? "上限" : "下限"}`}
          aria-valuemin={at(from)} aria-valuemax={at(to)} aria-valuenow={at(n)}
          style={{ zIndex: !upper && b === count ? 2 : 1 }}
          initial={false} animate={{ left: percent(n) }} transition={follow}
          whileTap={reduced ? undefined : { scale: 1.16 }}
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
