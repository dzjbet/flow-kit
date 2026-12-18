"use client";
import { useLayoutEffect, useRef } from "react";
import { FlowInput } from "./input.js";
import type { FlowSize } from "./provider.js";

/** Text is immediate. Only user edits / Enter issue searches; the host owns the results. */
export function FlowSearch({ label, value, onChange, onSearch, delay = 250, disabled, name, size }: {
  size?: FlowSize;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSearch: (query: string) => void;
  delay?: number;
  disabled?: boolean;
  name?: string;
}) {
  const composing = useRef(false);
  const pending = useRef<{ value: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const latest = useRef(onSearch);
  function cancel() {
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = null;
  }
  useLayoutEffect(() => {
    latest.current = onSearch;
    if (disabled || pending.current?.value !== value) cancel();
    if (disabled) composing.current = false;
  });
  useLayoutEffect(() => cancel, []);
  function schedule(text: string) {
    cancel();
    if (composing.current) return;
    if (!text) { onSearch(""); return; }
    pending.current = { value: text, timer: setTimeout(() => {
      pending.current = null;
      latest.current(text);
    }, delay) };
  }
  return <FlowInput size={size} label={label} value={value} name={name} disabled={disabled}
    enterKeyHint="search" clearable autoComplete="off"
    onCompositionStart={() => { cancel(); composing.current = true; }}
    onCompositionEnd={e => { composing.current = false; schedule(e.currentTarget.value); }}
    onChange={text => { onChange(text); schedule(text); }}
    onKeyDown={e => {
      if (composing.current || e.nativeEvent.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter") {
        e.preventDefault();
        if (e.repeat) return;
        cancel();
        onSearch(value);
      } else if (e.key === "Escape" && value) {
        e.preventDefault();
        e.stopPropagation();
        cancel();
        onChange("");
        onSearch("");
      }
    }} />;
}
