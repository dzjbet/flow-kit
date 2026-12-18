"use client";
import { motion } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

export type FlowOption = { id: string; label: string; disabled?: boolean; count?: number };
export type Choices = {
  size?: FlowSize;
  label: string;
  options: readonly FlowOption[];
  value: readonly string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
};

export function toggleChoice(value: readonly string[], id: string) {
  return value.includes(id) ? value.filter(key => key !== id) : [...value, id];
}

/** Retain selected IDs outside this page or search result, including disabled items. */
export function changeSubset(value: readonly string[], ids: readonly string[], checked: boolean) {
  const next = new Set(value);
  for (const id of ids) {
    if (checked) next.add(id);
    else next.delete(id);
  }
  return [...next];
}

/** The host defines the meaning of an empty selection and how filters combine. */
export function FlowFilters({ label, options, value, onChange, disabled, ink = false, size }: Choices & { ink?: boolean }) {
  const { transition, reduced, size: inherited } = useFlow("FlowFilters");
  const ids = new Set(value);
  return <div className="fk-filters" data-flow-size={size ?? inherited} data-ink={ink} role="group" aria-label={label}>
    {options.map(option => {
      const selected = ids.has(option.id);
      return <motion.button type="button" key={option.id} aria-pressed={selected}
        disabled={disabled || option.disabled} initial={false}
        whileTap={reduced || disabled || option.disabled ? undefined : { scale: .96 }}
        transition={transition} onClick={() => onChange(toggleChoice(value, option.id))}>
        {ink ? <>
          <motion.i aria-hidden initial={false} transition={transition}
            animate={{ scaleX: selected ? 1 : 0, opacity: selected ? 1 : 0 }} />
          <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none">
            <motion.path initial={false} transition={transition} animate={{ pathLength: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
              d="M1.5 6.2 4.6 9.2 10.5 2.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </> : <motion.span aria-hidden initial={false} transition={transition}
          animate={{ scale: selected ? 1 : .6, opacity: selected ? 1 : 0 }}>✓</motion.span>}
        {option.label}
        {option.count != null && <small>{option.count}</small>}
      </motion.button>;
    })}
  </div>;
}
