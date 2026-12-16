"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useFlow } from "./provider.js";

const pitch = 42;
const radians = Math.PI / 9;
const radius = pitch / radians;
type Grab = {
  id: number;
  start: number;
  origin: number;
  lastY: number;
  time: number;
  velocity: number;
  moved: boolean;
  braking: boolean;
};

// Keep the last few samples influential, independent of pointer event frequency.
function sample(g: Grab, y: number, time: number) {
  g.moved ||= Math.abs(y - g.start) >= 4;
  const dt = time - g.time;
  if (dt <= 0) return;
  const speed = ((y - g.lastY) * 1000) / dt;
  const weight = g.velocity * speed <= 0 ? 1 : 1 - Math.exp(-dt / 32);
  g.velocity += (speed - g.velocity) * weight;
  g.time = time;
  g.lastY = y;
}

function resist(position: number, limit: number) {
  const extra = position - limit;
  return limit + extra / (2 + Math.abs(extra) / pitch);
}

export function WheelPicker({ items, label, value, onChange, feel = "classic" }: {
  items: readonly string[];
  label: string;
  value: number;
  onChange: (index: number) => void;
  feel?: "classic" | "inertia";
}) {
  const { transition, reduced } = useFlow();
  const node = useRef<HTMLDivElement>(null);
  const grab = useRef<Grab | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [release, setRelease] = useState({ index: value, velocity: 0 });
  const consumed = useRef(release);
  const y = useMotionValue(-value * pitch);
  const shift = useTransform(y, (position) => position / pitch);
  const last = items.length - 1;
  const clamp = (n: number) => Math.max(0, Math.min(last, n));
  const refined = feel === "inertia";
  const elastic = refined && !reduced;
  // B coasts for 180ms per decay interval. Bound extreme custom settings.
  const coastSeconds = "mass" in transition
    ? Math.max(.09, Math.min(.30, 5.4 * transition.mass / transition.damping))
    : 0;

  function choose(index: number, velocity = 0) {
    clearTimeout(timer.current);
    const next = clamp(Math.round(index));
    setRelease({ index: next, velocity });
    if (next !== value) onChange(next);
  }

  // A gesture only proposes an index. The host's value always wins.
  const latest = useRef({ choose, transition });
  useLayoutEffect(() => {
    latest.current = { choose, transition };
  });
  useLayoutEffect(() => {
    grab.current = null;
    const target = -value * pitch;
    const distance = target - y.get();
    const velocity = consumed.current !== release && release.index === value
      ? release.velocity : 0;
    consumed.current = release;
    if (elastic && velocity * distance > 0 && Math.abs(distance) > pitch) {
      animate(y, target, {
        type: "inertia",
        velocity,
        timeConstant: Math.max(80, Math.min(300, 1000 * distance / velocity)),
        modifyTarget: () => target,
        restDelta: .4,
      });
    } else {
      animate(y, target, latest.current.transition);
    }
    return () => {
      clearTimeout(timer.current);
      y.stop();
    };
  }, [value, last, release, refined, reduced, y]);

  useLayoutEffect(() => {
    const el = node.current;
    if (!el) return;
    let delta = 0;
    let lastPixel = -Infinity;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || !e.deltaY || grab.current || !e.cancelable) return;
      e.preventDefault();
      clearTimeout(timer.current);
      // Pixel wheels already include device momentum. Follow them without a second fling.
      if (elastic && e.deltaMode === 0 &&
          (Math.abs(e.deltaY) < pitch || e.timeStamp - lastPixel < 100)) {
        lastPixel = e.timeStamp;
        const step = Math.max(-pitch, Math.min(pitch, e.deltaY));
        y.stop();
        y.set(-pitch * clamp((step - y.get()) / pitch));
        timer.current = setTimeout(() => latest.current.choose(-y.get() / pitch), 100);
        return;
      }
      delta += e.deltaMode ? Math.sign(e.deltaY) * pitch : e.deltaY;
      timer.current = setTimeout(() => { delta = 0; }, 140);
      if (Math.abs(delta) >= pitch / 2) {
        latest.current.choose(value + Math.sign(delta));
        delta = 0;
      }
    }
    const cancel = () => {
      grab.current = null;
      clearTimeout(timer.current);
      delta = 0;
      animate(y, -value * pitch, latest.current.transition);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("blur", cancel);
    return () => {
      clearTimeout(timer.current);
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("blur", cancel);
    };
  }, [value, last, elastic, y]);

  if (!items.length) return null;
  const track = {
    y, paddingTop: pitch * 2,
    "--fk-shift": elastic ? shift : undefined,
    "--fk-pitch": `${pitch}px`,
    "--fk-arc": `${radians}rad`,
    "--fk-radius": `${radius}px`,
  };
  return (
    <div ref={node} className="fk-wheel" data-drum={elastic} role="spinbutton" tabIndex={0}
      aria-label={label} aria-valuemin={0} aria-valuemax={last}
      aria-valuenow={value} aria-valuetext={items[value]}
      onKeyDown={(e) => {
        const next = { ArrowUp: value - 1, ArrowDown: value + 1, Home: 0, End: last, Escape: value };
        if (!Object.hasOwn(next, e.key)) return;
        e.preventDefault();
        grab.current = null;
        choose(next[e.key as keyof typeof next]);
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        clearTimeout(timer.current);
        const position = y.get();
        const braking = elastic && Math.abs(position + value * pitch) > 2;
        y.jump(position);
        // Invert resistance when catching a row already outside the boundary.
        const edge = -pitch * clamp(-position / pitch);
        const extra = position - edge;
        const origin = elastic && Math.abs(extra) < pitch
          ? edge + 2 * extra / (1 - Math.abs(extra) / pitch) : position;
        grab.current = {
          id: e.pointerId, start: e.clientY, origin, lastY: e.clientY,
          time: e.timeStamp, velocity: 0, moved: false, braking,
        };
      }}
      onPointerMove={(e) => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        if (refined) sample(g, e.clientY, e.timeStamp);
        const raw = g.origin + e.clientY - g.start;
        const limit = -pitch * clamp(-raw / pitch);
        y.set(elastic ? resist(raw, limit) : limit);
      }}
      onPointerUp={(e) => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        grab.current = null;
        const box = e.currentTarget.getBoundingClientRect();
        if (refined) {
          if (!g.moved && Math.abs(e.clientY - g.start) < 4) {
            const offset = g.braking ? 0 : e.clientY - box.top - box.height / 2;
            // Invert the cylinder projection so the visible row is the tap target.
            const rows = elastic ? Math.asin(offset / radius) / radians : offset / pitch;
            choose(Math.max(-2, Math.min(2, rows)) - y.get() / pitch);
            return;
          }
          if (e.clientY !== g.lastY) sample(g, e.clientY, e.timeStamp);
          const age = Math.max(0, e.timeStamp - g.time);
          const speed = g.velocity * Math.max(0, 1 - age / 85);
          const beyond = y.get() > 0 || y.get() < -last * pitch;
          const velocity = reduced || beyond || Math.abs(speed) < 180 ? 0 : speed;
          const travel = Math.max(-12 * pitch, Math.min(12 * pitch, velocity * coastSeconds));
          choose(-(y.get() + travel) / pitch, velocity);
          return;
        }
        const tap = Math.abs(e.clientY - g.start) < 4;
        const coast = reduced ? 0 : Math.max(-4 * pitch, Math.min(4 * pitch, y.getVelocity() * .12));
        choose(((tap ? e.clientY - box.top - box.height / 2 : -coast) - y.get()) / pitch);
      }}
      onLostPointerCapture={(e) => {
        if (grab.current?.id !== e.pointerId) return;
        grab.current = null;
        choose(value);
      }}
      style={{height: pitch * 5, lineHeight: `${pitch}px`}}
    >
      <motion.div aria-hidden style={track}>
        {items.map((text, i) => (
          <div key={i} data-selected={i === value} style={{ "--fk-row": i } as CSSProperties}>
            {text}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
