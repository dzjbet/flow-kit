export const presets = {
  A: { stiffness: 620, damping: 48, mass: 0.8 },
  B: { stiffness: 390, damping: 30, mass: 1 },
  C: { stiffness: 300, damping: 18, mass: 1.2 },
};

export type Physics = typeof presets.B;
export type FlowConfig = Physics;
export const defaults: FlowConfig = presets.B;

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
