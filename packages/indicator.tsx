"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useFlow } from "./provider.js";

export type IndicatorStyle = "slide" | "stretch" | "liquid";

/** Positioned parent and its pressed button share the same offset coordinate system. */
export function FlowIndicator({ value, variant, vertical, className = "fk-selection" }: {
  value: string | number;
  variant: IndicatorStyle;
  vertical: boolean;
  className?: string;
}) {
  const { transition, reduced } = useFlow("FlowSelector");
  const ref = useRef<HTMLSpanElement>(null);
  const [preview, setPreview] = useState<HTMLElement | null>(null);
  const drift = useMotionValue(0);
  useLayoutEffect(() => {
    const parent = ref.current!.parentElement!;
    setPreview(null);
    drift.jump(0);
    if (!vertical) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const row = (e.target as Element).closest<HTMLElement>("button[aria-pressed]:enabled");
      if (!row || !parent.contains(row)) return;
      setPreview(row);
      if (reduced) return;
      const box = row.getBoundingClientRect();
      drift.jump((e.clientY - box.top - box.height / 2) * .2);
    };
    const reset = () => {
      setPreview(null);
      if (!reduced) animate(drift, 0, transition);
    };
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerleave", reset);
    parent.addEventListener("pointercancel", reset);
    parent.addEventListener("keydown", reset);
    return () => {
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", reset);
      parent.removeEventListener("pointercancel", reset);
      parent.removeEventListener("keydown", reset);
    };
  }, [value, vertical, drift, reduced, transition]);
  const ready = useRef(false);
  const head = useMotionValue(0);
  const tail = useMotionValue(0);
  const size = useMotionValue(1);
  const liquid = variant === "liquid";
  // Cap the wake even for jumps across several groups.
  const wake = useTransform(() => {
    const limit = size.get() * (liquid ? .94 : .56);
    return limit * Math.tanh((head.get() - tail.get()) / limit);
  });
  const position = useTransform(() => head.get() - wake.get() / 2 + drift.get());
  const stretch = useTransform(() => 1 + Math.abs(wake.get()) / size.get());
  const squeeze = useTransform(stretch, s => liquid ? 1 - (s - 1) * .16 : 1);
  useLayoutEffect(() => {
    const node = ref.current!;
    const parent = node.parentElement!;
    const button = preview && parent.contains(preview) ? preview : parent.querySelector<HTMLElement>('button[aria-pressed=true]');
    if (!button) return;
    let previous: number | undefined;
    function measure() {
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = button!;
      node.style.width = `${w}px`;
      node.style.height = `${h}px`;
      node.style.left = `${vertical ? x : 0}px`;
      node.style.top = `${vertical ? 0 : y}px`;
      size.set(Math.max(1, vertical ? h : w));
      const target = vertical ? y : x;
      if (target === previous) return;
      previous = target;
      if (!ready.current || reduced || !("mass" in transition)) {
        head.jump(target);
        tail.jump(target);
      } else {
        animate(head, target, transition);
        animate(tail, target, variant === "slide" ? transition : {
          ...transition, stiffness: transition.stiffness * (liquid ? .56 : .7),
          damping: transition.damping * .94,
        });
      }
      ready.current = true;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [value, preview, vertical, variant, reduced, transition, head, tail, size]);
  return <motion.span ref={ref} aria-hidden className={className} style={{
    x: vertical ? 0 : position, y: vertical ? position : 0,
    scaleX: vertical ? squeeze : stretch, scaleY: vertical ? stretch : squeeze,
    borderRadius: liquid ? 999 : 10,
  }} />;
}
