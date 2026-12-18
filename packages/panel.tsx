"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePreview } from "./preview.js";
import { motion, animate, useMotionValue, useTransform } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

/** Dock within a positioned parent. Its content box is the travel area. */
export function FloatingPanel({ title, children, resizable = false, size }: {
  size?: FlowSize;
  title: string; children: ReactNode; resizable?: boolean;
}) {
  const { transition, reduced, en, size: inherited } = useFlow();
  const controlSize = size ?? inherited;
  const panel = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(240);
  const [mini, minimize] = useState(false);
  const { preview, start, events } = usePreview<number>(`${width}:${mini}:${resizable}:${controlSize}`, setWidth);
  const panelWidth = preview ?? width;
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
  return <motion.div className="fk-floating" data-flow-size={controlSize} ref={panel} style={{ x: left, y: top,
    width: resizable ? panelWidth : undefined }}>
    <button type="button" aria-label={`${en ? "Move " : "移动"}${title}`}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0 || preview !== null) return;
        e.currentTarget.focus({ preventScroll: true });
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
    {resizable ? <>
      <button type="button" className="fk-mini" aria-expanded={!mini}
        aria-label={`${en ? mini ? "Restore " : "Minimize " : mini ? "还原" : "最小化"}${title}`} onClick={() => minimize(!mini)}>{mini ? "□" : "−"}</button>
      <motion.div initial={false} inert={mini} style={{ overflow: "hidden" }}
        animate={{ height: mini ? 0 : "auto", opacity: mini ? 0 : 1 }} transition={transition}>
        {children}
      </motion.div>
      <div role="slider" tabIndex={0} aria-label={`${title}${en ? " width" : "宽度"}`} aria-valuenow={panelWidth}
        aria-valuemin={180} aria-valuemax={560} className="fk-window-size"
        {...events} onPointerDown={e => {
          if (grab.current) return;
          const origin = e.clientX;
          const direction = dock.current.right ? -1 : 1;
          const initial = panel.current!.offsetWidth;
          const limit = panel.current!.parentElement!.clientWidth;
          start(e, p => p.clientX === origin ? width :
            Math.max(180, Math.min(560, limit, Math.round(initial + direction * (p.clientX - origin)))));
        }} onKeyDown={e => {
          if (preview !== null) return;
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") setWidth(Math.max(180, width - 10));
          else if (e.key === "ArrowRight" || e.key === "ArrowUp") setWidth(Math.min(560, width + 10));
          else if (e.key === "Home") setWidth(180);
          else if (e.key === "End") setWidth(560);
          else return;
          e.preventDefault();
        }} />
    </> : children}
  </motion.div>;
}
