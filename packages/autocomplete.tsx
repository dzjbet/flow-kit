"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { useId, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { FlowInput } from "./input.js";
import { useFloating } from "./floating.js";
import { useFlow, type FlowSize } from "./provider.js";
import type { FlowOption } from "./filters.js";

function Suggestions({ anchor, id, rows, index, point, choose, size }: {
  size: FlowSize;
  anchor: RefObject<HTMLInputElement | null>; id: string; rows: readonly FlowOption[];
  index: number; point: (id: string | null) => void; choose: (option: FlowOption) => void;
}) {
  const panel = useFloating(anchor, "bottom");
  const { transition, reduced } = useFlow("FlowSelect");
  const present = useIsPresent();
  useLayoutEffect(() => {
    panel.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: "nearest" });
  }, [index, panel]);
  const closed = { opacity: 0, scaleY: reduced ? 1 : .9 };
  return <motion.div ref={panel} popover="manual" className="fk-popover fk-panel" inert={!present}
    initial={closed} animate={{ opacity: 1, scaleY: 1 }} exit={closed} transition={transition}
    onMouseDown={e => e.preventDefault()}>
    <FlowScrollbar size={size}><div role="listbox" id={id} className="fk-choice-list" data-flow-size={size} onPointerLeave={() => point(null)}>
      {index >= 0 && <motion.span aria-hidden initial={false} animate={{ y: `${index * 100}%` }} transition={transition} />}
      {rows.map((row, i) => <button key={row.id} type="button" tabIndex={-1} id={`${id}-${i}`}
        role="option" aria-selected={index === i} disabled={row.disabled}
        onPointerMove={e => { if (e.pointerType === "mouse" && !row.disabled) point(row.id); }}
        onClick={() => choose(row)}>{row.label}</button>)}
    </div></FlowScrollbar>
  </motion.div>;
}

export function FlowAutoComplete({ label, value, onChange, options, onSelect, filter, loading,
  error, empty, disabled, onSearch, size }: {
  size?: FlowSize;
  label: string; value: string; onChange: (text: string) => void;
  options: readonly FlowOption[]; onSelect?: (id: string) => void;
  filter?: false | ((option: FlowOption, query: string) => boolean);
  loading?: boolean; error?: string; empty?: string; disabled?: boolean;
  /** User input only; selection still calls onChange and onSelect. */
  onSearch?: (query: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { en, size: inherited } = useFlow();
  const id = useId();
  const [open, show] = useState(false);
  const [cursor, point] = useState<string | null>(null);
  const rows = useMemo(() => {
    if (loading || error || disabled) return [];
    if (filter === false) return options;
    const query = value.trim().toLowerCase();
    return options.filter(row => filter ? filter(row, value) : row.label.toLowerCase().includes(query));
  }, [options, value, filter, loading, error, disabled]);
  const visible = open && rows.length > 0;
  const index = rows.findIndex(row => !row.disabled && row.id === cursor);
  function reset(next: boolean) { show(next); point(null); }
  function choose(row: FlowOption) {
    reset(false);
    onChange(row.label);
    onSelect?.(row.id);
  }
  return <>
    <FlowInput size={size} ref={input} label={label} role="combobox" autoComplete="off" aria-autocomplete="list"
      aria-expanded={visible} aria-controls={visible ? id : undefined}
      aria-activedescendant={visible && index >= 0 ? `${id}-${index}` : undefined}
      disabled={disabled} aria-busy={loading} error={error}
      hint={open && !disabled ? loading ? en ? "Loading…" : "加载中…" : !rows.length ? empty : undefined : undefined}
      value={value} onChange={text => { onChange(text); reset(true); onSearch?.(text); }}
      onFocus={() => reset(true)} onClick={() => reset(true)} onBlur={() => reset(false)}
      onKeyDown={e => {
        if (e.nativeEvent.isComposing) return;
        if (open && e.key === "Escape") { reset(false); e.stopPropagation(); }
        else if (visible && e.key === "Enter" && index >= 0) choose(rows[index]);
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          show(true);
          const step = e.key === "ArrowDown" ? 1 : -1;
          let i = index < 0 && step < 0 ? rows.length - 1 : index + step;
          while (rows[i]?.disabled) i += step;
          if (rows[i]) point(rows[i].id);
        } else return;
        e.preventDefault();
      }} />
    <AnimatePresence>{visible && <Suggestions size={size ?? inherited} anchor={input} id={id} rows={rows}
      index={index} point={point} choose={choose} />}</AnimatePresence>
  </>;
}
