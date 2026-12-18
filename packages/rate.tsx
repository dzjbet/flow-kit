"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { FlowButton } from "./index.js";
import { useFlow, type FlowSize } from "./provider.js";

export function FlowRate({ label, value, onChange, disabled, size }: {
  size?: FlowSize;
  label: string; value: number; onChange: (stars: number) => void; disabled?: boolean;
}) {
  const { transition, reduced, en } = useFlow("FlowSelector");
  const [hover, preview] = useState<number | null>(null);
  const shown = disabled ? value : hover ?? value;
  return <div role="group" className="fk-rate" aria-label={label}
    onPointerLeave={() => preview(null)} onPointerCancel={() => preview(null)}
    onBlur={() => preview(null)} onKeyDown={e => {
      if (e.key === "Escape" && hover != null) {
        e.stopPropagation();
        e.preventDefault();
        preview(null);
      }
    }}>
    {[1, 2, 3, 4, 5].map(n => <FlowButton key={n} size={size} iconOnly variant="ghost" disabled={disabled}
          aria-label={`${n} ${en ? n === 1 ? "star" : "stars" : "星"}`} aria-pressed={value === n}
      onPointerEnter={e => { if (!disabled && e.pointerType === "mouse") preview(n); }}
      onFocus={e => { if (e.currentTarget.matches(":focus-visible")) preview(n); }}
      onKeyDown={e => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const next = e.key === "ArrowLeft" ? e.currentTarget.previousElementSibling : e.currentTarget.nextElementSibling;
        if (next instanceof HTMLButtonElement) next.focus();
      }}
      onClick={() => { preview(null); if (n !== value) onChange(n); }}>
      <motion.span aria-hidden initial={false} transition={transition}
        animate={{ scale: !reduced && hover === n && !disabled ? 1.16 : 1 }}>{n <= shown ? "★" : "☆"}</motion.span>
    </FlowButton>)}
    <output>{value} / 5</output>
  </div>;
}
