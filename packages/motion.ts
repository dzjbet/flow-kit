export const presets = {
  A: { stiffness: 620, damping: 48, mass: 0.8 },
  B: { stiffness: 390, damping: 30, mass: 1 },
  C: { stiffness: 300, damping: 18, mass: 1.2 },
};

export type Physics = typeof presets.B;
export type FlowConfig = Physics & { engine: "motion" | "css" };
export const defaults: FlowConfig = { ...presets.B, engine: "motion" };

// CSS is a time-based approximation, not a second spring solver.
export function cssTiming({ stiffness, damping, mass }: Physics) {
  const duration = Math.round(320 * Math.sqrt((390 * mass) / stiffness));
  const lift = Math.max(0, 1 - damping / (2 * Math.sqrt(stiffness * mass)));
  const curve = [0.2, 0.8, 0.25, 1 + lift * 0.85];
  return {
    duration,
    curve,
    timing: `${duration}ms cubic-bezier(${curve.join(",")})`,
  };
}

export function moveItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const next = [...items];
  if (from >= 0 && from < items.length && to >= 0 && to < items.length) {
    next.splice(to, 0, ...next.splice(from, 1));
  }
  return next;
}
