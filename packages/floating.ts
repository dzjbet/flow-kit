"use client";
import { useLayoutEffect, useRef, type RefObject } from "react";

export type Point = { x: number; y: number };

/** Manual popovers keep the host's theme while escaping clipping ancestors. */
export function useFloating(anchor: RefObject<HTMLElement | null>, placement: "top" | "bottom" | Point) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = panel.current!;
    const trigger = anchor.current!;
    node.showPopover?.();
    const place = () => {
      const box = trigger.getBoundingClientRect();
      const point = typeof placement === "object";
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const x = point ? placement.x : box.left + (box.width - width) / 2;
      const above = point ? placement.y : box.top - 8;
      const below = point ? placement.y : box.bottom + 8;
      const up = placement === "top" ? above >= height + 8 || above > innerHeight - below
        : below + height > innerHeight - 8 && above > innerHeight - below;
      const left = Math.max(8, Math.min(innerWidth - width - 8, x));
      node.style.left = `${left}px`;
      node.style.top = `${Math.max(8, Math.min(innerHeight - height - 8, up ? above - height : below))}px`;
      node.style.transformOrigin = `${point ? placement.x - left : width / 2}px ${up ? "bottom" : "top"}`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    observer.observe(trigger);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      if (node.isConnected) node.hidePopover?.();
    };
  }, [anchor, placement]);
  return panel;
}
