"use client";
import { useId, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

type InputProps = Omit<ComponentPropsWithoutRef<"input">,
  "type" | "value" | "defaultValue" | "onChange"> & {
  label: string;
  value: string;
  onChange: (text: string) => void;
  type?: "text" | "email" | "password" | "tel" | "url";
  hint?: string;
  error?: string;
  clearable?: boolean;
};

export function FlowInput({
  label, value, onChange, hint, error, clearable, ...input
}: InputProps) {
  const { transition, reduced } = useFlow("FlowInput");
  const generated = useId();
  const id = input.id ?? generated;
  const ref = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const raised = focused || !!value || !!input.placeholder;
  const message = error || hint;
  return <div className="fk-field" data-invalid={!!error}>
    <div className="fk-input">
      <motion.label htmlFor={id} initial={false}
        animate={{ y: raised ? -11 : 0, scale: raised ? .76 : 1 }}
        transition={value ? { duration: 0 } : transition}>{label}</motion.label>
      <input {...input} ref={ref} id={id} value={value}
        aria-invalid={error ? true : input["aria-invalid"]}
        aria-describedby={[input["aria-describedby"], message && `${id}-hint`].filter(Boolean).join(" ") || undefined}
        onFocus={e => { setFocused(true); input.onFocus?.(e); }}
        onBlur={e => { setFocused(false); input.onBlur?.(e); }}
        onChange={e => onChange(e.currentTarget.value)} />
      {clearable && value && !input.disabled && !input.readOnly &&
        <motion.button type="button" aria-label={`清空${label}`}
          initial={reduced ? false : { scale: .6 }} animate={{ scale: 1 }} transition={transition}
          onMouseDown={e => e.preventDefault()}
          onClick={() => { ref.current?.focus(); onChange(""); }}>×</motion.button>}
    </div>
    <div className="fk-hint" id={`${id}-hint`} aria-live="polite">{message}</div>
  </div>;
}
