"use client";
import type { ComponentProps } from "react";
import { motion } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

export function FlowCheckbox({ label, hideLabel, checked, indeterminate = false, onChange, size,
  disabled, name, value, ref, onPointerMove, onFocus }: Pick<ComponentProps<"label">, "ref" | "onPointerMove" | "onFocus"> & {
  label: string;
  size?: FlowSize;
  hideLabel?: boolean;
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
  value?: string;
}) {
  const { transition, size: inherited } = useFlow("FlowCheckbox");
  return <label ref={ref} className="fk-checkbox" data-flow-size={size ?? inherited} data-disabled={disabled} onPointerMove={onPointerMove} onFocus={onFocus}>
    <input type="checkbox" checked={checked} disabled={disabled} name={name} value={value}
      aria-label={hideLabel ? label : undefined}
      ref={node => { if (node) node.indeterminate = indeterminate; }}
      onChange={e => {
        // Native activation clears mixed state even if the host rejects the change.
        e.currentTarget.indeterminate = indeterminate;
        onChange(e.currentTarget.checked);
      }} />
    <svg aria-hidden viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round">
      <motion.path initial={false} transition={transition}
        animate={{ d: indeterminate ? "M4 9 L8 9 L14 9" : "M4 9 L8 13 L14 5",
          pathLength: checked || indeterminate ? 1 : 0, opacity: checked || indeterminate ? 1 : 0 }} />
    </svg>
    {!hideLabel && <span>{label}</span>}
  </label>;
}
