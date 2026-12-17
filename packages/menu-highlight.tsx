"use client";
import { useLayoutEffect, useRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { useFlow } from "./provider.js";

// One highlight per menu. Measure in scroll-content coordinates so moving the
// popover or scrolling its list doesn't require a new animation.
export function MenuHighlight({ index }: { index: number }) {
  const { transition, reduced } = useFlow("FlowContextMenu");
  const ref = useRef<HTMLSpanElement>(null);
  const y = useMotionValue(0);
  const height = useMotionValue(0);
  useLayoutEffect(() => {
    const menu = ref.current!.parentElement!;
    const row = menu.querySelectorAll(':scope > [role="menuitem"], :scope > [role="option"]')[index];
    if (!(row instanceof HTMLElement)) return;
    let top = -1, size = -1;
    const update = () => {
      if (top === row.offsetTop && size === row.offsetHeight) return;
      top = row.offsetTop;
      size = row.offsetHeight;
      if (reduced || !height.get()) {
        y.jump(top);
        height.jump(size);
      } else {
        animate(y, top, transition);
        animate(height, size, transition);
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(row);
    observer.observe(menu);
    update();
    return () => observer.disconnect();
  });
  return <motion.span ref={ref} aria-hidden className="fk-menu-highlight" style={{ y, height }} />;
}
