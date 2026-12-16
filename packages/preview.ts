"use client";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";

/** One pointer owns a temporary preview. Only pointerup may request a change. */
export function usePreview<T>(source: string, commit: (value: T) => void) {
  const [preview, set] = useState<T | null>(null);
  const drag = useRef<{ id: number; read: (event: PointerEvent) => T } | null>(null);
  function cancel() {
    drag.current = null;
    set(null);
  }
  useLayoutEffect(cancel, [source]);
  const active = preview !== null;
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
    return () => {
      window.removeEventListener("keydown", escape, true);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
    };
  }, [active]);
  function start(e: PointerEvent, read: (event: PointerEvent) => T) {
    if (drag.current || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, read };
    set(read(e));
  }
  function lost(e: PointerEvent) {
    if (drag.current?.id === e.pointerId) cancel();
  }
  return { preview, start, events: {
    onPointerMove(e: PointerEvent) {
      if (drag.current?.id === e.pointerId) set(drag.current.read(e));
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
