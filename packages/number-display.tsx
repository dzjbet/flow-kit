"use client";
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { useFlowSettings, type FlowSize } from "./provider.js";

export type FlowNumberOptions = {
  /** Default count. Roll moves each digit independently. */
  mode?: "count" | "roll" | "instant";
  /** Milliseconds from the latest update. Default 400; zero disables motion. */
  duration?: number;
  /** Default true. */
  grouping?: boolean;
  /** Fixed fraction digits (0–20). Omit for variable precision. */
  precision?: number;
  /** Show a plus sign for positive values. */
  signed?: boolean;
};

// One frame request for all active values; settled values leave the set.
const active = new Set<(time: number) => void>();
let frame: number | undefined;
function tick(time: number) {
  active.forEach(update => update(time));
  frame = active.size ? requestAnimationFrame(tick) : undefined;
}

const targets = new Map<Element, (visible: boolean) => void>();
let observer: IntersectionObserver | undefined;

function useTween(value: number, duration: number, magnitude?: number) {
  const [display, set] = useState(value);
  const current = useRef(value);
  const previous = useRef(magnitude);
  const pending = useRef<number | undefined>(undefined);
  useLayoutEffect(() => {
    const direction = magnitude === undefined ? 0 : Math.sign(magnitude - (previous.current ?? magnitude));
    previous.current = magnitude;
    const start = current.current;
    if (Object.is(start, value) || !duration || !Number.isFinite(start) || !Number.isFinite(value)) {
      pending.current = undefined;
      current.current = value;
      set(value);
      return;
    }
    // A digit crossing 9 → 0 travels one step forward, and vice versa.
    let end = value;
    if (direction > 0 && end < start) end += 10;
    if (direction < 0 && end > start) end -= 10;
    // Updates faster than the refresh rate share the first pending start time.
    const since = pending.current ??= performance.now();
    function update(time: number) {
      pending.current = undefined;
      const t = Math.min(1, Math.max(0, (time - since) / duration));
      const remaining = (1 - t) ** 3;
      let next = start * remaining + end * (1 - remaining);
      if (direction) next = (next + 10) % 10;
      if (t === 1) {
        active.delete(update);
        next = value;
      }
      current.current = next;
      set(next);
    }
    active.add(update);
    frame ??= requestAnimationFrame(tick);
    return () => {
      active.delete(update);
      if (!active.size && frame !== undefined) {
        cancelAnimationFrame(frame);
        frame = undefined;
      }
    };
  }, [value, duration, magnitude]);
  return duration ? display : value;
}

/** Attach ref to the visible container. `display` is for presentation only. */
export function useFlowNumber(value: number, options: FlowNumberOptions = {}) {
  return useReadout(value, options, false);
}

function useReadout(value: number, options: FlowNumberOptions, wheels: boolean) {
  const { defaults, reduced, locale } = useFlowSettings();
  const base = defaults.number;
  const mode = options.mode ?? base?.mode ?? "count";
  const ms = options.duration ?? base?.duration ?? 400;
  const grouping = options.grouping ?? base?.grouping ?? true;
  const signed = options.signed ?? base?.signed ?? false;
  const precision = options.precision ?? base?.precision;
  const format = useMemo(() => {
    const digits = Math.max(0, Math.min(20, Math.trunc(precision || 0)));
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits, maximumFractionDigits: precision == null ? 20 : digits,
      signDisplay: signed ? "exceptZero" : "auto", useGrouping: grouping,
    });
  }, [locale, precision, signed, grouping]);
  const [visible, show] = useState(true);
  const animate = !reduced && mode !== "instant" && ms > 0 && Number.isFinite(ms);
  const ref = useCallback((node: HTMLElement | null) => {
    if (!animate || !node || typeof IntersectionObserver === "undefined") return;
    observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) targets.get(entry.target)?.(entry.isIntersecting);
    });
    targets.set(node, show);
    observer.observe(node);
    return () => {
      targets.delete(node);
      observer?.unobserve(node);
    };
  }, [animate]);
  const duration = animate && visible ? ms : 0;
  const display = useTween(value, wheels && mode === "roll" ? 0 : duration);
  const target = useMemo(() => Number.isFinite(value) ? format.format(value) : "—", [format, value]);
  // Keep intermediate frames at the precision of the destination.
  const places = target.split(".")[1]?.length ?? 0;
  const text = Object.is(display, value) ? target : format.format(Number(display.toFixed(places)));
  return { ref, display, text, target, duration, mode };
}

function Digit({ value, duration, magnitude }: { value: number; duration: number; magnitude: number }) {
  const position = useTween(value, duration, magnitude);
  const digit = Math.floor(position);
  return <span className="fk-roll">
    <span style={{ transform: `translateY(${(digit - position) * 100}%)` }}>
      {digit}<span>{(digit + 1) % 10}</span>
    </span>
  </span>;
}

type Props = FlowNumberOptions & Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  value: number;
  /** Overrides the surrounding size. Use style or className for custom typography. */
  size?: FlowSize;
  prefix?: string;
  suffix?: string;
};

export function FlowNumber({ value, prefix = "", suffix = "", mode, duration, precision,
  grouping, signed, size, className = "", ...props }: Props) {
  const number = useReadout(value, { mode, duration, precision, grouping, signed }, true);
  const { target, text } = number;
  const roll = number.mode === "roll" && number.duration > 0 && Number.isFinite(value);
  const point = target.includes(".") ? target.indexOf(".") : target.length;
  return <span {...props} ref={number.ref} data-flow-size={size} className={`fk-readout ${className}`}>
    {prefix}
    <span className="fk-readout-value">
      <span className="fk-readout-target">{target}</span>
      <span aria-hidden="true">{roll ? Array.from(target, (char, index) =>
        /\d/.test(char) ? <Digit key={index - point} value={Number(char)}
          duration={number.duration} magnitude={Math.abs(value)} /> : char) : text}</span>
    </span>
    {suffix}
  </span>;
}
