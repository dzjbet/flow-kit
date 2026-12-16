"use client";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

export type FlowOption = { id: string; label: string; disabled?: boolean; count?: number };
export type Choices = {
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
export function FlowFilters({ label, options, value, onChange, disabled }: Choices) {
  const { transition, reduced } = useFlow("FlowFilters");
  const ids = new Set(value);
  return <div className="fk-filters" role="group" aria-label={label}>
    {options.map(option => {
      const selected = ids.has(option.id);
      return <motion.button type="button" key={option.id} aria-pressed={selected}
        disabled={disabled || option.disabled} initial={false}
        whileTap={reduced || disabled || option.disabled ? undefined : { scale: .96 }}
        transition={transition} onClick={() => onChange(toggleChoice(value, option.id))}>
        <motion.span aria-hidden initial={false} transition={transition}
          animate={{ scale: selected ? 1 : .6, opacity: selected ? 1 : 0 }}>✓</motion.span>
        {option.label}
        {option.count != null && <small>{option.count}</small>}
      </motion.button>;
    })}
  </div>;
}
