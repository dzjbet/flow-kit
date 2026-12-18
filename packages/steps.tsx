"use client";
import { motion } from "motion/react";
import { FlowButton } from "./index.js";
import { useFlow, type FlowSize } from "./provider.js";
import type { FlowOption } from "./filters.js";

export function FlowSteps({ label, options, value, onChange, size }: {
  size?: FlowSize;
  label: string; options: readonly FlowOption[]; value: string; onChange?: (id: string) => void;
}) {
  const { transition, size: inherited } = useFlow("FlowSelector");
  const index = options.findIndex(option => option.id === value);
  if (index < 0) return null;
  return <ol className="fk-steps" data-flow-size={size ?? inherited} aria-label={label}>
    {options.map((step, i) => {
      const current = i === index;
      const content = <><b>{i + 1}</b><span>{step.label}</span></>;
      return <li key={step.id} aria-current={current ? "step" : undefined}>
        {i > 0 && <div className="fk-step-link" aria-hidden>
          <motion.div initial={false} animate={{ scaleX: i <= index ? 1 : 0 }} transition={transition} />
        </div>}
        {onChange ? <FlowButton size={size} variant="ghost" disabled={step.disabled}
          onClick={() => { if (!current) onChange(step.id); }}>{content}</FlowButton> : content}
      </li>;
    })}
  </ol>;
}
