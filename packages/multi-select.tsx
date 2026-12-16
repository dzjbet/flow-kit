"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useFlow } from "./provider.js";
import { toggleChoice, type Choices } from "./filters.js";
import { useFloating } from "./floating.js";

function Options({ anchor, id, options, value, label, onChange, close }: Choices & {
  anchor: RefObject<HTMLButtonElement | null>;
  id: string;
  close: () => void;
}) {
  const panel = useFloating(anchor, "bottom");
  const present = useIsPresent();
  const { reduced, transition } = useFlow("FlowMultiSelect");
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const visible = options.filter(option => option.label.toLowerCase().includes(term));
  const enabled = visible.filter(item => !item.disabled);
  const selected = new Set(value);
  const all = enabled.length > 0 && enabled.every(item => selected.has(item.id));
  useLayoutEffect(() => {
    if (present) search.current?.focus({ preventScroll: true });
  }, [present]);
  useEffect(() => {
    if (!present) return;
    const outside = (e: Event) => {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !anchor.current?.contains(target)) close();
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("blur", close);
    };
  }, [present, close, panel, anchor]);
  const hidden = { opacity: 0, scale: reduced ? 1 : .96 };
  return <motion.div className="fk-popover fk-multi-panel" ref={panel} popover="manual"
    id={id} role="group" aria-label={label} inert={!present} aria-hidden={!present}
    initial={hidden} animate={{ opacity: 1, scale: 1 }} exit={hidden} transition={transition}
    onKeyDown={e => {
      if (e.nativeEvent.isComposing) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
        anchor.current?.focus({ preventScroll: true });
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const inputs = Array.from(e.currentTarget.querySelectorAll<HTMLInputElement>("input:enabled"));
      const index = inputs.indexOf(e.target as HTMLInputElement);
      inputs[(index + (e.key === "ArrowDown" ? 1 : -1) + inputs.length) % inputs.length].focus();
    }}>
    <input ref={search} placeholder={`搜索${label}`} aria-label={`搜索${label}`} value={query}
      onChange={e => setQuery(e.currentTarget.value)}
      onKeyDown={e => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.preventDefault(); }} />
    <div className="fk-multi-tools">
      <small aria-live="polite">已选 {value.length} 项</small>
      <button type="button" disabled={!enabled.length} onClick={() => {
        for (const option of enabled) {
          if (all) selected.delete(option.id);
          else selected.add(option.id);
        }
        onChange([...selected]);
      }}>{all ? "取消全选匹配项" : "全选匹配项"}</button>
    </div>
    <div className="fk-multi-list">
      {visible.map(option => <label key={option.id}>
        <input type="checkbox" disabled={option.disabled} checked={selected.has(option.id)}
          onChange={() => onChange(toggleChoice(value, option.id))} />
        {option.label}
      </label>)}
      {!visible.length && <small>没有匹配项</small>}
    </div>
  </motion.div>;
}

export function FlowMultiSelect({ name, ...props }: Choices & { name?: string }) {
  const { label, value, options, disabled } = props;
  const [expanded, expand] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const id = useId();
  const open = expanded && !disabled;
  const selected = options.filter(item => value.includes(item.id));
  useEffect(() => { if (disabled) expand(false); }, [disabled]);
  return <>
    <button type="button" className="fk-multi-trigger" ref={anchor} disabled={disabled}
      aria-expanded={open} aria-controls={open ? id : undefined}
      onClick={() => expand(!open)}
      onKeyDown={e => {
        if (e.key === "ArrowDown") { e.preventDefault(); expand(true); }
        if (e.key === "Escape" && open) { e.stopPropagation(); e.preventDefault(); expand(false); }
      }}>
      <span>{label}{selected.length ? ` · ${selected.map(item => item.label).join("、")}` : ""}</span>
      <span aria-hidden>{open ? "⌃" : "⌄"}</span>
    </button>
    <AnimatePresence>
      {open && <Options {...props} id={id} anchor={anchor} close={() => expand(false)} />}
    </AnimatePresence>
    {name && selected.map(item => <input type="hidden" key={item.id} name={name} value={item.id}
      disabled={disabled || item.disabled} />)}
  </>;
}
