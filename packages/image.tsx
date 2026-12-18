"use client";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { FlowButton } from "./index.js";
import { FlowDialog } from "./overlays.js";
import { useFlow, type FlowSize } from "./provider.js";

type ImageProps = { src: string; alt: string; size?: FlowSize };
type Point = { x: number; y: number };
type View = Point & { scale: number };
const initial = { x: 0, y: 0, scale: 1 };

function Viewer({ src, alt, size }: ImageProps) {
  const { transition, reduced, en } = useFlow("FlowDialog");
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const percent = useTransform(scale, n => `${Math.round(n * 100)}%`);
  const target = useRef(1);
  const points = useRef(new Map<number, Point>()).current;
  const before = useRef<View>(initial);
  const bounds = useRef({ width: 0, height: 0, w: 0, h: 0, cx: 0, cy: 0 });
  function measure() {
    const el = frame.current!;
    const box = el.getBoundingClientRect();
    bounds.current = { width: el.clientWidth, height: el.clientHeight,
      w: image.current!.offsetWidth, h: image.current!.offsetHeight,
      cx: box.left + box.width / 2, cy: box.top + box.height / 2 };
  }
  function apply(view: View, immediate = false) {
    const { width, height, w, h } = bounds.current;
    const z = Math.min(5, Math.max(1, view.scale));
    const clamp = (n: number, size: number) => Math.sign(n) * Math.min(Math.abs(n), Math.max(0, size / 2));
    target.current = z;
    const set = (v: typeof x, n: number) => {
      if (immediate || reduced) v.jump(n);
      else animate(v, n, transition);
    };
    set(scale, z);
    set(x, clamp(view.x, w * z - width));
    set(y, clamp(view.y, h * z - height));
  }
  function zoom(z: number) {
    if (points.size) return;
    measure();
    const ratio = Math.max(1, Math.min(5, z)) / scale.get();
    apply({ scale: z, x: x.get() * ratio, y: y.get() * ratio });
  }
  function cancel() {
    if (!points.size) return;
    points.clear();
    apply(before.current, true);
  }
  useEffect(() => {
    const resize = () => { points.clear(); apply(initial, true); };
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", resize);
    };
  }, []);
  function gesture() {
    const [a, b = a] = points.values();
    return { x: (a.x + b.x) / 2 - bounds.current.cx, y: (a.y + b.y) / 2 - bounds.current.cy,
      distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
  }
  return <>
    <div className="fk-image-frame" ref={frame} tabIndex={0} role="group" aria-label={en ? "Image zoom" : "图片缩放"}
      onKeyDown={e => {
        if (e.key === "Escape" && points.size) { e.preventDefault(); cancel(); }
        else if (e.key === "+" || e.key === "=") zoom(target.current + .5);
        else if (e.key === "-") zoom(target.current - .5);
        else if (e.key === "0") zoom(1);
        else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
          measure();
          apply({ scale: target.current, x: x.get() + (e.key === "ArrowRight" ? -40 : e.key === "ArrowLeft" ? 40 : 0),
            y: y.get() + (e.key === "ArrowDown" ? -40 : e.key === "ArrowUp" ? 40 : 0) });
        } else return;
        e.preventDefault();
      }}
      onDoubleClick={() => zoom(target.current > 1 ? 1 : 2)}
      onPointerDown={e => {
        if (points.size >= 2 || e.button !== 0) return;
        if (!points.size) {
          measure();
          before.current = { x: x.get(), y: y.get(), scale: scale.get() };
          apply(before.current, true);
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }}
      onPointerMove={e => {
        if (!points.has(e.pointerId)) return;
        const from = gesture();
        points.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const to = gesture();
        const z = Math.min(5, Math.max(1, scale.get() * to.distance / from.distance));
        const ratio = z / scale.get();
        apply({ scale: z, x: to.x + (x.get() - from.x) * ratio, y: to.y + (y.get() - from.y) * ratio }, true);
      }}
      onPointerUp={e => points.delete(e.pointerId)} onPointerCancel={cancel}
      onLostPointerCapture={e => { if (points.has(e.pointerId)) cancel(); }}>
      <motion.img ref={image} src={src} alt={alt} draggable={false} style={{ x, y, scale }} />
    </div>
    <div className="fk-image-actions">
      <FlowButton size={size} iconOnly variant="secondary" aria-label={en ? "Zoom out" : "缩小"} onClick={() => zoom(target.current - .5)}>−</FlowButton>
      <motion.output>{percent}</motion.output>
      <FlowButton size={size} iconOnly variant="secondary" aria-label={en ? "Zoom in" : "放大"} onClick={() => zoom(target.current + .5)}>+</FlowButton>
      <FlowButton size={size} variant="ghost" onClick={() => zoom(1)}>{en ? "Reset" : "还原"}</FlowButton>
    </div>
  </>;
}

export function FlowImagePreview({ src, alt, size }: ImageProps) {
  const [open, toggle] = useState(false);
  return <FlowDialog label={alt} triggerSize={size} open={open} onChange={toggle}
    trigger={<img className="fk-image-thumb" src={src} alt={alt} />}>
    <Viewer key={src} src={src} alt={alt} size={size} />
  </FlowDialog>;
}
