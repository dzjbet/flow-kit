"use client";
import { useLayoutEffect, useRef, type RefObject } from "react";

export type Point = { x: number; y: number };
export type Placement = "top" | "bottom" | "left" | "right";
export type FloatingBox = { left: number; top: number; width: number; height: number; above: boolean; arrow: number };

/** Manual popovers keep the host's theme while escaping clipping ancestors. */
export function useFloating(anchor: RefObject<HTMLElement | null>, placement: Placement | Point,
  onPlace?: (box: FloatingBox) => void) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = panel.current!;
    const trigger = anchor.current;
    if (!trigger) return;
    node.showPopover?.();
    const place = () => {
      const box = trigger.getBoundingClientRect();
      const point = typeof placement === "object";
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const roomLeft = box.left - 16;
      const roomRight = innerWidth - box.right - 16;
      const side = (placement === "left" || placement === "right") && Math.max(roomLeft, roomRight) >= width;
      const leftward = placement === "left" ? roomLeft >= width : roomRight < width;
      const x = point ? placement.x : side ? (leftward ? box.left - width - 8 : box.right + 8)
        : box.left + (box.width - width) / 2;
      const above = point ? placement.y : box.top - 8;
      const below = point ? placement.y : box.bottom + 8;
      const up = placement === "top" ? above >= height + 8 || above > innerHeight - below
        : below + height > innerHeight - 8 && above > innerHeight - below;
      const left = Math.max(8, Math.min(innerWidth - width - 8, x));
      const y = side ? box.top + (box.height - height) / 2 : up ? above - height : below;
      const top = Math.max(8, Math.min(innerHeight - height - 8, y));
      node.style.left = `${left}px`;
      node.style.top = `${top}px`;
      node.style.transformOrigin = side ? `${leftward ? "right" : "left"} center` :
        `${point ? placement.x - left : width / 2}px ${up ? "bottom" : "top"}`;
      onPlace?.({ left, top, width, height, above: up, arrow: Math.max(12, Math.min(width - 12, box.left + box.width / 2 - left)) });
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
  }, [anchor, placement, onPlace]);
  return panel;
}
