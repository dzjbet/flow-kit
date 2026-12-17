"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { FlowRangeSlider } from "./numbers.js";
import { FlowSlider } from "./slider.js";
import { FlowScrollbar } from "./scrollbar.js";
import { FlowSelector } from "./index.js";

export function FlowTimeline({ duration, cursor, onSeek, range, onChange }: {
  duration: number; cursor: number; onSeek: (second: number) => void;
  range: readonly [number, number]; onChange: (range: [number, number]) => void;
}) {
  const [level, zoom] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  const position = cursor / duration;
  useLayoutEffect(() => {
    const el = viewport.current!;
    el.scrollLeft = el.scrollWidth * position - el.clientWidth / 2;
  }, [level, duration]);
  return <div className="fk-timeline">
    <FlowSelector label="时间轴缩放" items={["1×", "2×", "4×"]} value={level} onChange={zoom} />
    <p>游标 {cursor} 秒 · 选段 {range[0]} – {range[1]} 秒</p>
    <FlowScrollbar><div ref={viewport} style={{ overflowX: "auto" }}>
      <div style={{ width: `${100 * 2 ** level}%`, boxSizing: "border-box", padding: 16 }}>
        <div aria-hidden style={{ display: "flex", justifyContent: "space-between" }}>
          {Array.from({ length: 4 * 2 ** level + 1 }, (_, i) => <small key={i}>{+(duration * i / (4 * 2 ** level)).toFixed(2)}</small>)}
        </div>
        <FlowSlider label="游标" max={duration} snap={false} value={cursor} onChange={onSeek} formatValue={n => `${n}s`} />
        <FlowRangeSlider label="选段" max={duration} value={range} onChange={onChange} />
      </div>
    </div></FlowScrollbar>
  </div>;
}
