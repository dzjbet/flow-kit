// Speeds are px/s. Let stale samples expire when the finger comes to rest.
export type Swipe = {
  start: number;
  lastY: number;
  time: number;
  velocity: number;
  moved: boolean;
};

export function sample(g: Swipe, y: number, time: number) {
  g.moved ||= Math.abs(y - g.start) >= 4;
  const dt = time - g.time;
  if (dt <= 0) return;
  const speed = ((y - g.lastY) * 1000) / dt;
  const weight = g.velocity * speed <= 0 ? 1 : 1 - Math.exp(-dt / 32);
  g.velocity += (speed - g.velocity) * weight;
  g.time = time;
  g.lastY = y;
}

export function releaseSpeed(g: Swipe, y: number, time: number) {
  if (y !== g.lastY) sample(g, y, time);
  return g.velocity * Math.max(0, 1 - Math.max(0, time - g.time) / 85);
}
