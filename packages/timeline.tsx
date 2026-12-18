"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { FlowRangeSlider } from "./numbers.js";
import { FlowSlider } from "./slider.js";
import { FlowScrollbar } from "./scrollbar.js";
import { FlowSelector } from "./index.js";
import { useFlowSettings, type FlowSize } from "./provider.js";

export function FlowTimeline({ duration, cursor, onSeek, range, onChange, size }: {
  size?: FlowSize;
  duration: number; cursor: number; onSeek: (second: number) => void;
  range: readonly [number, number]; onChange: (range: [number, number]) => void;
}) {
  const [level, zoom] = useState(0);
  const { locale, size: inherited } = useFlowSettings();
  const en = locale === "en-US";
  const cursorLabel = en ? "Cursor" : "游标";
  const rangeLabel = en ? "Selection" : "选段";
  const unit = en ? "s" : "秒";
  const viewport = useRef<HTMLDivElement>(null);
  const position = cursor / duration;
  useLayoutEffect(() => {
    const el = viewport.current!;
    el.scrollLeft = el.scrollWidth * position - el.clientWidth / 2;
  }, [level, duration]);
  return <div className="fk-timeline" data-flow-size={size ?? inherited}>
    <FlowSelector size={size} label={en ? "Timeline zoom" : "时间轴缩放"} items={["1×", "2×", "4×"]} value={level} onChange={zoom} />
    <p>{cursorLabel} {cursor} {unit} · {rangeLabel} {range[0]} – {range[1]} {unit}</p>
    <FlowScrollbar><div ref={viewport} style={{ overflowX: "auto" }}>
      <div style={{ width: `${100 * 2 ** level}%`, boxSizing: "border-box", padding: "calc(var(--fk-control-pad) + 3px)" }}>
        <div aria-hidden style={{ display: "flex", justifyContent: "space-between" }}>
          {Array.from({ length: 4 * 2 ** level + 1 }, (_, i) => <small key={i}>{+(duration * i / (4 * 2 ** level)).toFixed(2)}</small>)}
        </div>
        <FlowSlider size={size} label={cursorLabel} max={duration} snap={false} value={cursor} onChange={onSeek} formatValue={n => `${n}s`} />
        <FlowRangeSlider size={size} label={rangeLabel} max={duration} value={range} onChange={onChange} />
      </div>
    </div></FlowScrollbar>
  </div>;
}
