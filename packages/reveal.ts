"use client";
import { flushSync } from "react-dom";

export type ThemeEffect = "reveal" | "fade" | "instant";
let running: ViewTransition | undefined;

/** Only for an explicit page-wide theme change, never for live color picking. */
export function changeTheme(apply: () => void, effect: ThemeEffect, point?: { x: number; y: number }) {
  running?.skipTransition();
  running = undefined;
  const root = document.documentElement;
  const clean = () => {
    delete root.dataset.fkThemeEffect;
    root.style.removeProperty("--fk-wipe");
    root.style.removeProperty("--fk-origin");
  };
  clean();
  if (effect === "instant" || !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    return;
  }
  const { x, y } = point ?? { x: innerWidth / 2, y: innerHeight / 2 };
  root.dataset.fkThemeEffect = effect;
  root.style.setProperty("--fk-origin", `${x}px ${y}px`);
  root.style.setProperty("--fk-wipe",
    `${Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))}px`);
  const view = document.startViewTransition(() => {
    if (running === view) flushSync(apply);
  });
  running = view;
  const finish = () => {
    if (running !== view) return;
    running = undefined;
    clean();
  };
  void view.finished.then(finish, finish);
}
