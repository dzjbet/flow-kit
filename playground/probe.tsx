import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { FlowButton, componentPhysics, useReducedMotion, type FlowConfig } from "../packages";

type Sample = { t: number; x: number };
function report(samples: Sample[]) {
  const intervals = samples.slice(1).map((s, i) => s.t - samples[i].t).filter(dt => dt > 0).sort((a, b) => a - b);
  if (!intervals.length) return "";
  const median = intervals[Math.floor(intervals.length / 2)];
  const slow = intervals.filter(n => n > median * 1.5).length;
  return `中位 ${median.toFixed(1)} ms · P95 ${intervals[Math.ceil(intervals.length * .95) - 1].toFixed(1)} ms · 慢帧 ${slow}`;
}

export function Probe({ config, api }: { config: FlowConfig; api: string }) {
  const reduced = useReducedMotion();
  const dot = useRef<HTMLSpanElement>(null);
  const [running, run] = useState(false);
  const [frames, display] = useState<Sample[]>([]);
  useEffect(() => {
    if (!running) return;
    const origin = dot.current!.parentElement!.getBoundingClientRect().left;
    const start = performance.now();
    const samples: Sample[] = [];
    let last = 0;
    let frame = requestAnimationFrame(sample);
    function sample() {
      const t = performance.now() - start;
      samples.push({ t, x: dot.current!.getBoundingClientRect().left - origin });
      if (t - last >= 200 || t >= 5000) {
        last = t;
        display(samples.slice());
      }
      if (t >= 5000) run(false);
      else frame = requestAnimationFrame(sample);
    }
    const stop = () => run(false);
    document.addEventListener("visibilitychange", stop);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [running]);
  const trace = frames.filter(s => s.t <= 1500);
  const peak = Math.max(0, ...trace.map(s => s.x - 100));
  const stable = trace[trace.map(s => Math.abs(s.x - 100) > 1).lastIndexOf(true) + 1];
  const speeds = trace.map(({ t, x }, i) => i ? 1000 * (x - trace[i - 1].x) / Math.max(.1, t - trace[i - 1].t) : 0);
  const scale = Math.max(1, ...speeds.map(Math.abs));
  return <div className="fk-probe">
    <FlowButton size="small" variant="secondary" onClick={() => { if (!running) display([]); run(!running); }}>
      {running ? "停止采样" : "实测帧间隔"}
    </FlowButton>
    <small>　5 秒内操作示例 · 慢帧指间隔超过本轮中位数 1.5 倍</small>
    <div style={{ width: 112, marginBlock: 8 }} hidden={reduced}>
      <motion.span ref={dot} style={{ display: "block", width: 10, height: 10, borderRadius: 10, background: "var(--accent)" }}
        initial={false} animate={{ x: running && !reduced ? 100 : 0 }}
        transition={running && !reduced ? { type: "spring", ...componentPhysics(config, api) } : { duration: 0 }} />
    </div>
    <div>{report(frames)}</div>
    {!reduced && trace.length > 1 && <>
      <svg viewBox="0 0 300 90" role="img" aria-label="实测参考点位移和速度" style={{ width: "100%", maxHeight: 115 }}>
        <path d="M0 25H300 M0 70H300" stroke="currentColor" opacity=".25" strokeDasharray="3 3" />
        <polyline fill="none" stroke="var(--accent)" points={trace.map(s => `${s.t / 5},${55 - s.x * .3}`).join(" ")} />
        <polyline fill="none" stroke="currentColor" points={trace.map((s, i) => `${s.t / 5},${70 - speeds[i] / scale * 16}`).join(" ")} />
      </svg>
      <div>参考点前 1.5 秒 · 彩线位移 / 黑白线速度 · 峰速 {scale.toFixed()} px/s · 超调 {peak.toFixed(1)} px ·
        稳定 {stable && trace.at(-1)!.t - stable.t >= 100 ? `${stable.t.toFixed()} ms（±1px）` : "待定"}</div>
    </>}
  </div>;
}
