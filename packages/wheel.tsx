"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";
import { sample, releaseSpeed, type Swipe } from "./swipe.js";

const pitches = { mini: 28, small: 34, medium: 42, large: 50 };
const radians = Math.PI / 9;
type Grab = Swipe & {
  id: number;
  origin: number;
  braking: boolean;
  incoming: number;
  caughtAt: number;
};

function resist(position: number, limit: number, pitch: number) {
  const extra = position - limit;
  return limit + extra / (2 + Math.abs(extra) / pitch);
}

function wrap(index: number, count: number) {
  return ((index % count) + count) % count;
}

export function WheelPicker({ items, label, value, onChange, kinetic = false, loop = false, onTick, size }: {
  size?: FlowSize;
  items: readonly string[];
  label: string;
  value: number;
  onChange: (index: number) => void;
  kinetic?: boolean;
  /** Wrap in both directions; onChange still receives an index into items. */
  loop?: boolean;
  /** Decorative feedback for passing a mark, never a selection event. */
  onTick?: () => void;
}) {
  const { transition, reduced, size: inherited } = useFlow();
  const pitch = pitches[size ?? inherited];
  const radius = pitch / radians;
  const node = useRef<HTMLDivElement>(null);
  const grab = useRef<Grab | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [release, setRelease] = useState({ index: value, velocity: 0 });
  const consumed = useRef(release);
  const y = useMotionValue(-value * pitch);
  const last = items.length - 1;
  const cycle = loop && last > 0 ? items.length : 0;
  // Keep gesture coordinates continuous. Only the visible strip wraps, with
  // enough extra rows on either side for the projected cylinder.
  const pad = cycle ? 4 : 0;
  const strip = useTransform(y, position => cycle ? -(pad + wrap(-position / pitch, cycle)) * pitch : position);
  const shift = useTransform(strip, position => position / pitch);
  const clamp = (n: number) => cycle ? n : Math.max(0, Math.min(last, n));
  const destination = useRef(value);
  function nearest(index: number) {
    return cycle ? index + cycle * Math.round((-y.get() / pitch - index) / cycle) : index;
  }
  const elastic = !reduced;
  // Re-anchor before subscribing to ticks. A size change is never a selection.
  const previousPitch = useRef(pitch);
  useLayoutEffect(() => {
    if (previousPitch.current === pitch) return;
    previousPitch.current = pitch;
    y.jump(-value * pitch);
  }, [pitch, value, y]);
  useLayoutEffect(() => {
    if (!onTick || reduced) return;
    let mark = clamp(Math.round(-y.get() / pitch));
    return y.on("change", position => {
      const next = clamp(Math.round(-position / pitch));
      if (next !== mark) onTick();
      mark = next;
    });
  }, [onTick, reduced, last, cycle, y, pitch]);
  // B coasts for 180ms per decay interval. Bound extreme custom settings.
  const coastSeconds = "mass" in transition
    ? Math.max(.09, Math.min(.30, 5.4 * transition.mass / transition.damping))
    : 0;

  function choose(index: number, velocity = 0) {
    clearTimeout(timer.current);
    const row = clamp(Math.round(index));
    const next = cycle ? wrap(row, cycle) : row;
    setRelease({ index: row, velocity });
    if (next !== value) onChange(next);
  }

  // A gesture only proposes an index. The host's value always wins.
  const latest = useRef({ choose, transition });
  useLayoutEffect(() => {
    latest.current = { choose, transition };
  });
  useLayoutEffect(() => {
    grab.current = null;
    const accepted = consumed.current !== release &&
      (cycle ? wrap(release.index, cycle) : release.index) === value;
    destination.current = accepted ? release.index : nearest(value);
    const target = -destination.current * pitch;
    const distance = target - y.get();
    const velocity = accepted ? release.velocity : 0;
    consumed.current = release;
    if (kinetic && elastic && velocity * distance > 0 && Math.abs(distance) > pitch) {
      // Cubic coast starts at 3 * distance / duration and reaches the mark at zero speed.
      animate(y, target, {
        type: "tween", duration: Math.max(.16, Math.min(.9, 3 * distance / velocity)),
        ease: t => 1 - (1 - t) ** 3,
      });
    } else if (elastic && velocity * distance > 0 && Math.abs(distance) > pitch) {
      animate(y, target, {
        type: "inertia",
        velocity,
        timeConstant: Math.max(80, Math.min(300, 1000 * distance / velocity)),
        modifyTarget: () => target,
        restDelta: .4,
      });
    } else {
      const spring = latest.current.transition;
      const snapSpeed = Math.min(Math.abs(distance) * 12, Math.max(0, Math.sign(distance) * velocity));
      // Do not inherit the track's old velocity after braking or reversing direction.
      const snap = kinetic && "mass" in spring && Math.abs(distance) <= pitch
        ? { ...spring, stiffness: spring.stiffness * 1.32, damping: spring.damping * 1.16 }
        : spring;
      animate(y, target, { ...snap, velocity: Math.sign(distance) * snapSpeed });
    }
    return () => {
      clearTimeout(timer.current);
      y.stop();
    };
  }, [value, last, cycle, release, elastic, kinetic, y, pitch]);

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
        latest.current.choose(destination.current + Math.sign(delta));
        delta = 0;
      }
    }
    const cancel = () => {
      grab.current = null;
      clearTimeout(timer.current);
      delta = 0;
      lastPixel = -Infinity;
      destination.current = nearest(value);
      animate(y, -destination.current * pitch, { ...latest.current.transition, velocity: 0 });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("blur", cancel);
    return () => {
      clearTimeout(timer.current);
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("blur", cancel);
    };
  }, [value, last, cycle, elastic, y, pitch]);

  if (!items.length) return null;
  const track = {
    y: cycle ? strip : y, paddingTop: pitch * 2,
    "--fk-shift": elastic ? shift : undefined,
    "--fk-pitch": `${pitch}px`,
    "--fk-arc": `${radians}rad`,
    "--fk-radius": `${radius}px`,
  };
  return (
    <div ref={node} className="fk-wheel" data-flow-size={size ?? inherited} data-drum={elastic} data-kinetic={kinetic && elastic} role="spinbutton" tabIndex={0}
      aria-label={label} aria-valuemin={0} aria-valuemax={last}
      aria-valuenow={value} aria-valuetext={items[value]}
      onKeyDown={(e) => {
        const row = destination.current;
        const next = { ArrowUp: row - 1, ArrowDown: row + 1, Home: nearest(0), End: nearest(last), Escape: nearest(value) };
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
        const braking = elastic && Math.abs(position + destination.current * pitch) > 2;
        const incoming = kinetic && braking && y.isAnimating() ? y.getVelocity() : 0;
        y.jump(position);
        // Invert resistance when catching a row already outside the boundary.
        const edge = -pitch * clamp(-position / pitch);
        const extra = position - edge;
        const origin = elastic && Math.abs(extra) < pitch
          ? edge + 2 * extra / (1 - Math.abs(extra) / pitch) : position;
        grab.current = {
          id: e.pointerId, start: e.clientY, origin, lastY: e.clientY,
          time: e.timeStamp, velocity: 0, moved: false, braking,
          incoming, caughtAt: e.timeStamp,
        };
      }}
      onPointerMove={(e) => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        sample(g, e.clientY, e.timeStamp);
        let raw = g.origin + e.clientY - g.start;
        if (kinetic && elastic && (cycle || (raw < 0 && raw > -last * pitch))) {
          // A small detent at low speeds; exact row centers stay fixed.
          const strength = 1 / (1 + (g.velocity / 340) ** 2);
          raw -= strength * 1.65 * Math.sin(2 * Math.PI * raw / pitch);
        }
        const limit = -pitch * clamp(-raw / pitch);
        y.set(elastic ? resist(raw, limit, pitch) : limit);
      }}
      onPointerUp={(e) => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        grab.current = null;
        if (!g.moved && Math.abs(e.clientY - g.start) < 4) {
          const box = e.currentTarget.getBoundingClientRect();
          const offset = g.braking ? 0 : e.clientY - box.top - box.height / 2;
          // Invert the cylinder projection so the visible row is the tap target.
          const rows = elastic ? Math.asin(offset / radius) / radians : offset / pitch;
          choose(Math.max(-2, Math.min(2, rows)) - y.get() / pitch);
          return;
        }
        const speed = releaseSpeed(g, e.clientY, e.timeStamp);
        const beyond = !cycle && (y.get() > 0 || y.get() < -last * pitch);
        let velocity = reduced || beyond || Math.abs(speed) < 180 ? 0 : speed;
        if (kinetic && velocity) {
          const carry = g.incoming * .42 * Math.max(0, 1 - (e.timeStamp - g.caughtAt) / 240);
          // Opposing momentum can brake, but cannot reverse the user's new gesture.
          velocity += Math.sign(carry) * Math.min(Math.abs(carry), Math.abs(velocity) * .65);
        }
        const friction = kinetic ? .34 + .94 * Math.tanh(Math.abs(velocity) / 1150) : 1;
        const limit = (kinetic ? 20 : 12) * pitch;
        const travel = Math.max(-limit, Math.min(limit, velocity * coastSeconds * friction));
        choose(-(y.get() + travel) / pitch, velocity);
      }}
      onLostPointerCapture={(e) => {
        if (grab.current?.id !== e.pointerId) return;
        grab.current = null;
        choose(nearest(value));
      }}
      style={{height: pitch * 5, lineHeight: `${pitch}px`}}
    >
      <motion.div aria-hidden style={track}>
        {Array.from({ length: items.length + 2 * pad }, (_, i) => {
          const index = cycle ? wrap(i - pad, cycle) : i;
          return <div key={i} data-selected={index === value} style={{ "--fk-row": i } as CSSProperties}>
            {items[index]}
          </div>;
        })}
      </motion.div>
    </div>
  );
}
