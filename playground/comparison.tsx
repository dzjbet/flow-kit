import { useEffect, useMemo, useState } from "react";
import { spring } from "motion";
import { FlowButton, FlowSelector, componentPhysics, presets, useReducedMotion, type FlowConfig } from "../packages";

const interval = 5;
const duration = 1200;
const rates = [.25, .5, 1];
const metrics = ["位移", "速度", "回弹"] as const;
const units = ["px", "px/s", "px"];

function trace(label: string, config: FlowConfig, api: string) {
  const physics = componentPhysics(config, api);
  const generator = spring({ ...physics, keyframes: [0, 100] });
  const positions = Array.from({ length: duration / interval + 1 }, (_, i) => generator.next(i * interval).value);
  const speed = positions.map((_, i) => i === 0 ? 0 :
    ((positions[i + 1] ?? positions[i]) - positions[i - 1]) * 1000 / (i === positions.length - 1 ? interval : interval * 2));
  const overshoot = positions.map(n => Math.max(0, n - 100));
  return { label, values: [positions, speed, overshoot], peak: Math.max(...overshoot) };
}

function sample(points: number[], ms: number) {
  const i = Math.floor(ms / interval);
  return points[i] + ((points[i + 1] ?? points[i]) - points[i]) * (ms / interval - i);
}

export function Comparison({ config, api }: { config: FlowConfig; api: string }) {
  const reduced = useReducedMotion();
  const [metric, select] = useState(0);
  const [rate, speed] = useState(1);
  const [playing, play] = useState(!reduced);
  const [ms, seek] = useState(0);
  const traces = useMemo(() => {
    const rows = Object.entries(presets).map(([key, preset], i) =>
      trace(`${key} · ${["克制", "丝滑", "弹性"][i]}`, { ...preset, adaptive: config.adaptive }, api));
    if (!Object.values(presets).some(p => p.stiffness === config.stiffness &&
      p.damping === config.damping && p.mass === config.mass)) rows.push(trace("自定义", config, api));
    return rows;
  }, [config, api]);
  const chart = useMemo(() => {
    const values = traces.flatMap(row => row.values[metric]);
    const min = Math.floor(Math.min(...values));
    const max = Math.max(1, Math.ceil(Math.max(...values)));
    const y = (value: number) => 134 - (value - min) / (max - min) * 124;
    const paths = traces.map(row => row.values[metric].map((v, i) =>
      `${i ? "L" : "M"}${i * 2} ${y(v).toFixed(2)}`).join(" "));
    return { min, max, y, paths };
  }, [traces, metric]);
  useEffect(() => {
    if (reduced) play(false);
    if (reduced || !playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(tick);
    function tick(now: number) {
      const delta = Math.max(0, now - last) * rate;
      last = now;
      seek(t => Math.min(duration, t + delta));
      frame = requestAnimationFrame(tick);
    }
    const pause = () => { if (document.hidden) play(false); };
    document.addEventListener("visibilitychange", pause);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [playing, rate, reduced]);
  useEffect(() => { if (ms === duration) play(false); }, [ms]);
  return <div className="comparison">
    <div className="compare-tools">
      <FlowButton size="small" variant="secondary" onClick={() => { seek(0); play(!reduced); }}>{reduced ? "回到起点" : "同步重播"}</FlowButton>
      {!reduced && <>
        <FlowButton size="small" variant="secondary" disabled={ms === duration} onClick={() => play(!playing)}>{playing ? "暂停" : "继续"}</FlowButton>
        <FlowSelector label="播放速度" indicator="stretch" items={rates.map(n => `${n}×`)}
          value={rates.indexOf(rate)} onChange={i => speed(rates[i])} />
      </>}
    </div>
    <div className="compare-lanes">
      {traces.map(({ label, values, peak }, i) => <div key={label} data-series={i}>
        <strong>{label}</strong>
        <div className="compare-track" aria-hidden><i style={{ left: `${sample(values[0], ms) * .5}%` }} /></div>
        <span>{sample(values[metric], ms).toFixed(1)} {units[metric]}</span>
        <small>峰值超调 {peak.toFixed(1)}%</small>
      </div>)}
    </div>
    <div className="compare-tools">
      <FlowSelector label="曲线指标" indicator="stretch" items={metrics} value={metric} onChange={select} />
      <small>{chart.min} – {chart.max} {units[metric]}</small>
    </div>
    <svg className="compare-chart" viewBox="0 0 480 144" preserveAspectRatio="none" role="img"
      aria-label={`${metrics[metric]}曲线，0 到 ${duration} 毫秒`}>
      <path d={`M0 ${chart.y(metric === 0 ? 100 : 0)}H480`} stroke="currentColor" strokeDasharray="4 4" opacity=".45" />
      {chart.paths.map((path, i) => <path key={i} data-series={i} d={path} stroke="var(--series)"
        fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
      <path d={`M${ms * 480 / duration} 0v144`} stroke="currentColor" />
    </svg>
    <input type="range" min="0" max={duration} step="1" value={Math.round(ms)} aria-label="对比时间"
      aria-valuetext={`${Math.round(ms)} 毫秒`} onPointerDown={() => play(false)}
      onChange={e => { play(false); seek(e.currentTarget.valueAsNumber); }} />
    <div className="compare-tools"><small>0 ms</small><b>{Math.round(ms)} ms</b><small>{duration} ms</small></div>
    <p>从静止移动 100 px 的理论响应，每 5 ms 采样。速度由位移差估算，回弹显示越过目标的距离。</p>
  </div>;
}
