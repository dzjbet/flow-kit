"use client";
import { useId, useLayoutEffect, useRef } from "react";
import { motion } from "motion/react";
import { FlowIndicator } from "./indicator.js";
import { useFlow } from "./provider.js";

export type Pagination = {
  page: number;
  pageSize: number;
  onChange: (page: number) => void;
};

export function pageWindow(total: number, page: number, pageSize: number) {
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || !Number.isSafeInteger(total) || total < 0)
    throw new RangeError("Expected a nonnegative total and a positive integer pageSize.");
  const count = Math.ceil(total / pageSize);
  const current = Math.min(count, Math.max(1, Number.isSafeInteger(page) ? page : 1));
  return { count, current, start: Math.max(0, current - 1) * pageSize };
}

/** One-based page numbers. Changing the total never initiates a host request. */
export function FlowPagination({ page, pageSize, total, onChange, label = "分页", disabled, sliding }: Pagination & {
  total: number;
  label?: string;
  disabled?: boolean;
  sliding?: boolean;
}) {
  const { transition, reduced } = useFlow("FlowSelector");
  const scope = useId();
  const { count, current } = pageWindow(total, page, pageSize);
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const nav = root.current;
    if (nav?.contains(document.activeElement))
      nav.querySelector<HTMLButtonElement>("[aria-current]")?.focus({ preventScroll: true });
  }, [current]);
  if (!count) return null;
  const first = Math.max(1, Math.min(current - 2, count - 4));
  return <nav ref={root} className="fk-pagination" aria-label={label}
    onKeyDown={e => {
      const keys = { Home: 1, End: count, ArrowLeft: current - 1, ArrowRight: current + 1 };
      if (disabled || !Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      const next = keys[e.key as keyof typeof keys];
      if (next >= 1 && next <= count && next !== current) onChange(next);
    }}>
    <button type="button" aria-label="上一页" disabled={disabled || current <= 1}
      onClick={() => onChange(current - 1)}>‹</button>
    <div className="fk-page-window" data-sliding={sliding}>
      <FlowIndicator value={current} variant="stretch" vertical={false} />
      {Array.from({ length: Math.min(count, 5) }, (_, i) => {
        const n = first + i;
        return <button type="button" key={i} disabled={disabled}
          aria-pressed={current === n} aria-current={current === n ? "page" : undefined}
          aria-label={`第 ${n} 页`} onClick={() => { if (n !== current) onChange(n); }}>
          {sliding && !reduced
            ? <motion.span key={n} layoutId={`${scope}-${n}`} layout="position" transition={transition}
                initial={{ opacity: .45, scale: .82 }} animate={{ opacity: 1, scale: 1 }}>{n}</motion.span>
            : n}
        </button>;
      })}
    </div>
    <button type="button" aria-label="下一页" disabled={disabled || current >= count}
      onClick={() => onChange(current + 1)}>›</button>
  </nav>;
}
