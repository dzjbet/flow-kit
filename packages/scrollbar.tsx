"use client";
import { useLayoutEffect, useRef, type ReactElement } from "react";
import type { FlowSize } from "./provider.js";

/** The single child remains the native scroll port, including its role, focus and ref. */
export function FlowScrollbar({ children, className = "", size }: {
  size?: FlowSize;
  children: ReactElement;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = frame.current!;
    const port = root.firstElementChild as HTMLElement;
    const horizontal = root.lastElementChild as HTMLElement;
    const vertical = horizontal.previousElementSibling as HTMLElement;
    const tracks = [vertical, horizontal];
    const thumb = (track: HTMLElement) => track.firstElementChild as HTMLElement;
    const ratios = new Map<HTMLElement, number>();
    let timer: ReturnType<typeof setTimeout>;
    let drag: { track: HTMLElement; id: number; start: number; offset: number; ratio: number } | null = null;
    let rtlOrigin = 0;

    function position() {
      for (const [track, ratio] of ratios) {
        const y = track === vertical;
        const offset = y ? port.scrollTop : rtlOrigin + port.scrollLeft;
        thumb(track).style.transform = `translate${y ? "Y" : "X"}(${offset / ratio}px)`;
      }
    }
    function measure() {
      const style = getComputedStyle(port);
      rtlOrigin = style.direction === "rtl" ? port.scrollWidth - port.clientWidth : 0;
      vertical.hidden = style.overflowY === "hidden" || port.scrollHeight <= port.clientHeight || port.clientHeight < 32;
      horizontal.hidden = style.overflowX === "hidden" || port.scrollWidth <= port.clientWidth || port.clientWidth < 32;
      ratios.clear();
      for (const track of tracks) {
        if (track.hidden) continue;
        const y = track === vertical;
        const visible = y ? port.clientHeight : port.clientWidth;
        const total = y ? port.scrollHeight : port.scrollWidth;
        const length = y ? track.clientHeight : track.clientWidth;
        const size = Math.min(length - 1, Math.max(24, length * visible / total));
        thumb(track).style[y ? "height" : "width"] = `${size}px`;
        ratios.set(track, (total - visible) / (length - size));
      }
      if (drag && ratios.get(drag.track) !== drag.ratio) finish();
      position();
    }
    function scroll() {
      position();
      if (!root.hasAttribute("data-scrolling")) root.dataset.scrolling = "";
      clearTimeout(timer);
      timer = setTimeout(() => delete root.dataset.scrolling, 750);
    }
    function start(e: PointerEvent) {
      if (drag || !e.isPrimary || e.button !== 0) return;
      const track = e.currentTarget as HTMLElement;
      const y = track === vertical;
      const ratio = ratios.get(track);
      if (!ratio) return;
      e.preventDefault();
      e.stopPropagation();
      track.setPointerCapture(e.pointerId);
      track.dataset.held = "";
      drag = { track, id: e.pointerId, start: y ? e.clientY : e.clientX,
        offset: y ? port.scrollTop : port.scrollLeft, ratio };
      window.addEventListener("keydown", escape, true);
      window.addEventListener("blur", finish);
    }
    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const y = drag.track === vertical;
      const delta = (y ? e.clientY : e.clientX) - drag.start;
      port[y ? "scrollTop" : "scrollLeft"] = drag.offset + delta * drag.ratio;
      position();
    }
    function finish(e?: Event) {
      if (!drag || (e instanceof PointerEvent && e.pointerId !== drag.id)) return;
      const { track, id } = drag;
      drag = null;
      delete track.dataset.held;
      if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
      window.removeEventListener("keydown", escape, true);
      window.removeEventListener("blur", finish);
    }
    function escape(e: KeyboardEvent) {
      if (!drag || e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      port[drag.track === vertical ? "scrollTop" : "scrollLeft"] = drag.offset;
      finish();
    }
    // Only the floating handle sits outside the native wheel target.
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || !e.cancelable) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? port.clientHeight : 1;
      const left = port.scrollLeft, top = port.scrollTop;
      port.scrollBy({ left: (e.deltaX || (e.shiftKey ? e.deltaY : 0)) * unit,
        top: e.shiftKey ? 0 : e.deltaY * unit, behavior: "instant" });
      if (port.scrollLeft !== left || port.scrollTop !== top) e.preventDefault();
    }
    root.dataset.ready = "";
    const resize = new ResizeObserver(measure);
    function observe() {
      resize.disconnect();
      resize.observe(port);
      for (const node of port.children) resize.observe(node);
      measure();
    }
    const mutations = new MutationObserver(observe);
    mutations.observe(port, { childList: true });
    observe();
    const controller = new AbortController();
    const { signal } = controller;
    port.addEventListener("scroll", scroll, { signal });
    for (const track of tracks) {
      track.addEventListener("pointerdown", start, { signal });
      track.addEventListener("pointermove", move, { signal });
      track.addEventListener("pointerup", finish, { signal });
      track.addEventListener("pointercancel", finish, { signal });
      track.addEventListener("lostpointercapture", finish, { signal });
      track.addEventListener("wheel", wheel, { passive: false, signal });
    }
    return () => {
      finish();
      clearTimeout(timer);
      resize.disconnect();
      mutations.disconnect();
      controller.abort();
      delete root.dataset.scrolling;
      delete root.dataset.ready;
    };
  }, [children.type, children.key]);
  return <div ref={frame} className={`fk-scroll ${className}`}>
    {children}
    <div className="fk-scroll-y" data-flow-size={size} aria-hidden hidden><span /></div>
    <div className="fk-scroll-x" data-flow-size={size} aria-hidden hidden><span /></div>
  </div>;
}
