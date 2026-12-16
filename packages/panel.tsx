"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { motion, animate, useMotionValue, useTransform } from "motion/react";
import { useFlow } from "./provider.js";

/** Dock within a positioned parent. Its content box is the travel area. */
export function FloatingPanel({ title, children }: { title: string; children: ReactNode }) {
  const { transition, reduced } = useFlow();
  const panel = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const bounds = useRef({ width: 0, height: 0 });
  // Keep the spring's overshoot inside the travel area, including on re-grab.
  const left = useTransform(x, n => Math.max(0, Math.min(bounds.current.width, n)));
  const top = useTransform(y, n => Math.max(0, Math.min(bounds.current.height, n)));
  const dock = useRef({ right: false, fraction: 0 });
  const grab = useRef<{ id: number; dx: number; dy: number } | null>(null);

  function settle() {
    grab.current = null;
    animate(x, dock.current.right ? bounds.current.width : 0, transition);
    animate(y, dock.current.fraction * bounds.current.height, transition);
  }
  useLayoutEffect(() => {
    const el = panel.current!;
    const parent = el.parentElement!;
    function resize() {
      grab.current = null;
      bounds.current = {
        width: Math.max(0, parent.clientWidth - el.offsetWidth),
        height: Math.max(0, parent.clientHeight - el.offsetHeight),
      };
      x.jump(dock.current.right ? bounds.current.width : 0);
      y.jump(dock.current.fraction * bounds.current.height);
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    observer.observe(parent);
    window.addEventListener("blur", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("blur", resize);
    };
  }, [x, y]);
  return <motion.div className="fk-floating" ref={panel} style={{ x: left, y: top }}>
    <button type="button" aria-label={`移动${title}`}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        x.jump(left.get());
        y.jump(top.get());
        grab.current = { id: e.pointerId, dx: e.clientX - x.get(), dy: e.clientY - y.get() };
      }}
      onPointerMove={e => {
        const g = grab.current;
        if (g?.id !== e.pointerId) return;
        x.set(Math.max(0, Math.min(bounds.current.width, e.clientX - g.dx)));
        y.set(Math.max(0, Math.min(bounds.current.height, e.clientY - g.dy)));
      }}
      onPointerUp={e => {
        if (grab.current?.id !== e.pointerId) return;
        const { width, height } = bounds.current;
        const coast = reduced ? 0 : .1;
        dock.current = {
          right: x.get() + x.getVelocity() * coast > width / 2,
          fraction: Math.max(0, Math.min(1, (y.get() + y.getVelocity() * coast) / (height || 1))),
        };
        settle();
      }}
      onLostPointerCapture={e => { if (grab.current?.id === e.pointerId) settle(); }}
      onKeyDown={e => {
        if (e.key === "ArrowLeft") dock.current.right = false;
        else if (e.key === "ArrowRight") dock.current.right = true;
        else if (e.key === "ArrowUp") dock.current.fraction = Math.max(0, dock.current.fraction - .1);
        else if (e.key === "ArrowDown") dock.current.fraction = Math.min(1, dock.current.fraction + .1);
        else if (e.key !== "Escape") return;
        e.preventDefault();
        settle();
      }}>
      <span aria-hidden>⠿</span> {title}
    </button>
    {children}
  </motion.div>;
}
