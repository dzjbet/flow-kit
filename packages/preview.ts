"use client";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";

// Cancellation reads the current gesture ref, never a captured preview value.
export function useDragCancel(active: boolean, cancel: () => void) {
  useLayoutEffect(() => {
    if (!active) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      cancel();
    };
    window.addEventListener("keydown", escape, true);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      window.removeEventListener("keydown", escape, true);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, [active]);
}

/** One pointer owns a temporary preview. Only pointerup may request a change. */
export function usePreview<T>(source: string, commit: (value: T) => void) {
  const [preview, set] = useState<T | null>(null);
  const drag = useRef<{ id: number; owner: Element; last: T; read: (event: PointerEvent) => T } | null>(null);
  function cancel() {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    if (active.owner.hasPointerCapture(active.id)) active.owner.releasePointerCapture(active.id);
    set(null);
  }
  useLayoutEffect(cancel, [source]);
  useDragCancel(preview !== null, cancel);
  function start(e: PointerEvent, read: (event: PointerEvent) => T) {
    if (drag.current || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const last = read(e);
    drag.current = { id: e.pointerId, owner: e.currentTarget, read, last };
    set(last);
  }
  function lost(e: PointerEvent) {
    if (drag.current?.id === e.pointerId) cancel();
  }
  return { preview, start, events: {
    onPointerMove(e: PointerEvent) {
      const active = drag.current;
      if (active?.id !== e.pointerId) return;
      const next = active.read(e);
      if (Object.is(next, active.last)) return;
      active.last = next;
      set(next);
    },
    onPointerUp(e: PointerEvent) {
      if (drag.current?.id !== e.pointerId) return;
      const value = drag.current.read(e);
      cancel();
      commit(value);
    },
    onPointerCancel: lost,
    onLostPointerCapture: lost,
  } };
}
