"use client";
import { useEffect, useId, useImperativeHandle, useRef, useState, type ComponentPropsWithRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

type InputProps = Omit<ComponentPropsWithRef<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "size"> & {
  /** Presets override the provider (default medium); numbers pass through to the native input. */
  size?: FlowSize | number;
  label: string;
  value: string;
  onChange: (text: string) => void;
  type?: "text" | "email" | "password" | "tel" | "url";
  hint?: string;
  error?: string;
  /** Increment only after a rejected submit, not on each validation pass. */
  rejection?: number;
  success?: string;
  clearable?: boolean;
  showCount?: boolean;
};

export function FlowInput({
  label, value, onChange, hint, error, clearable, rejection, success, showCount, size, ref: forwarded, ...input
}: InputProps) {
  const { transition, reduced, en, size: globalSize } = useFlow("FlowInput");
  const controlSize = typeof size === "string" ? size : globalSize;
  const inline = controlSize === "mini" || controlSize === "small";
  const generated = useId();
  const id = input.id ?? generated;
  const ref = useRef<HTMLInputElement>(null);
  useImperativeHandle(forwarded, () => ref.current!, []);
  const [focused, setFocused] = useState(false);
  const raised = !inline && (focused || !!value || !!input.placeholder);
  const message = error || success || hint;
  const x = useMotionValue(0);
  const last = useRef(rejection);
  useEffect(() => {
    const rejected = rejection !== undefined && rejection !== last.current;
    last.current = rejection;
    if (reduced || !error || !rejected) x.jump(0);
    else animate(x, [0, -5, 4, -2, 1, 0], { duration: .3, ease: "easeInOut" });
    return () => x.stop();
  }, [rejection, error, reduced, x]);
  return <div className="fk-field" data-flow-size={controlSize} data-invalid={!!error}>
    <motion.div className="fk-input" style={{ x }}>
      <motion.label htmlFor={id} initial={false}
        animate={{ y: raised ? (controlSize === "large" ? -10 : -8) : 0, scale: raised ? .76 : 1 }}
        transition={value ? { duration: 0 } : transition}>{label}</motion.label>
      <input {...input} size={typeof size === "number" ? size : undefined} ref={ref} id={id} value={value}
        aria-invalid={error ? true : input["aria-invalid"]}
        aria-describedby={[input["aria-describedby"], message && `${id}-hint`].filter(Boolean).join(" ") || undefined}
        onFocus={e => { setFocused(true); input.onFocus?.(e); }}
        onBlur={e => { setFocused(false); input.onBlur?.(e); }}
        onChange={e => { x.jump(0); onChange(e.currentTarget.value); }} />
      {success && !error && <motion.span aria-hidden className="fk-valid"
        initial={reduced ? false : { scale: .55 }} animate={{ scale: 1 }} transition={transition}>✓</motion.span>}
      {clearable && value && !input.disabled && !input.readOnly &&
        <motion.button type="button" aria-label={`${en ? "Clear " : "清空"}${label}`}
          initial={reduced ? false : { scale: .6 }} animate={{ scale: 1 }} transition={transition}
          onMouseDown={e => e.preventDefault()}
          onClick={() => { x.jump(0); ref.current?.focus(); onChange(""); }}>×</motion.button>}
    </motion.div>
    <div className="fk-field-footer">
      <div className="fk-hint" id={`${id}-hint`} aria-live="polite">{message}</div>
      {showCount && <small className="fk-count">{value.length}{input.maxLength != null && ` / ${input.maxLength}`}</small>}
    </div>
  </div>;
}
