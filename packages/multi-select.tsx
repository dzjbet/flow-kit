"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject, type ReactNode } from "react";
import { animate, AnimatePresence, motion, useIsPresent, useMotionValue, useTransform } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";
import { changeSubset, toggleChoice, type Choices } from "./filters.js";
import { useFloating } from "./floating.js";
import { FlowCheckbox } from "./checkbox.js";

type MultiOptions = Choices & { maxSelected?: number; searchable?: boolean; selectAll?: boolean };

function Options({ anchor, id, options, value, label, onChange, close, maxSelected, size,
  searchable: searchProp, selectAll: allProp }: MultiOptions & {
  anchor: RefObject<HTMLButtonElement | null>;
  id: string;
  close: () => void;
}) {
  const panel = useFloating(anchor, "bottom");
  const present = useIsPresent();
  const { reduced, transition, defaults, en, size: inherited } = useFlow("FlowMultiSelect");
  const controlSize = size ?? inherited;
  const searchable = searchProp ?? defaults.multiSelect?.searchable ?? true;
  const selectAll = allProp ?? defaults.multiSelect?.selectAll ?? true;
  const searchLabel = `${en ? "Search " : "搜索"}${label}`;
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const activeRow = useRef<HTMLLabelElement>(null);
  const first = useRef(true);
  const highlight = useMotionValue(0);
  const height = useMotionValue(0);
  const drift = useMotionValue(0);
  const y = useTransform(() => highlight.get() + drift.get());
  const term = searchable ? query.trim().toLowerCase() : "";
  const visible = options.filter(option => option.label.toLowerCase().includes(term));
  const visibleKey = visible.map(option => option.id).join("\0");
  const enabled = visible.filter(item => !item.disabled).map(item => item.id);
  const selected = new Set(value);
  const all = enabled.length > 0 && enabled.every(id => selected.has(id));
  const full = maxSelected !== undefined && selected.size >= maxSelected;
  const blocked = (id: string) => full && !selected.has(id);
  const batch = changeSubset(value, enabled, !all);
  useLayoutEffect(() => {
    if (present) (search.current ?? panel.current?.querySelector<HTMLInputElement>("input:enabled") ??
      panel.current)?.focus({ preventScroll: true });
  }, [present, searchable, panel]);
  useLayoutEffect(() => {
    const row = activeRow.current;
    if (!row) {
      if (reduced) height.jump(0);
      else animate(height, 0, transition);
      drift.jump(0);
      first.current = true;
      return;
    }
    const top = row.offsetTop;
    const size = row.offsetHeight;
    if (reduced || first.current) {
      highlight.jump(top);
      height.jump(size);
      // The first pointer move has already supplied its in-row offset.
      if (reduced) drift.jump(0);
      first.current = false;
    } else {
      animate(highlight, top, transition);
      animate(height, size, transition);
    }
  }, [active, visibleKey, reduced, transition, highlight, height, drift, controlSize]);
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
  return <motion.div className="fk-popover fk-multi-panel" data-flow-size={controlSize} ref={panel} popover="manual"
    id={id} role="group" tabIndex={-1} aria-label={label} inert={!present} aria-hidden={!present}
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
      if (inputs.length) inputs[(index + (e.key === "ArrowDown" ? 1 : -1) + inputs.length) % inputs.length].focus();
    }}>
    {searchable && <input ref={search} placeholder={searchLabel} aria-label={searchLabel} value={query}
      onChange={e => { setQuery(e.currentTarget.value); setActive(null); }}
      onKeyDown={e => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.preventDefault(); }} />}
    <div className="fk-multi-tools">
      <small aria-live="polite">{en ? "Selected" : "已选"} {selected.size}{maxSelected !== undefined && ` / ${maxSelected}`}{!en && " 项"}</small>
      {selectAll && <button type="button" disabled={!enabled.length || (!all && maxSelected !== undefined && batch.length > maxSelected)}
        onClick={() => onChange(batch)}>
        {en ? all ? "Clear matches" : "Select matches" : all ? "取消全选匹配项" : "全选匹配项"}
      </button>}
    </div>
    <FlowScrollbar><div className="fk-multi-list" onPointerLeave={() => {
      if (!reduced) animate(drift, 0, transition);
    }}>
      <motion.div className="fk-multi-highlight" aria-hidden initial={false} style={{ y, height }} />
      {visible.map(option => <FlowCheckbox size={size} key={option.id} ref={active === option.id ? activeRow : null}
        label={option.label} disabled={option.disabled || blocked(option.id)} checked={selected.has(option.id)}
        onFocus={() => { setActive(option.id); drift.jump(0); }}
        onChange={() => onChange(toggleChoice(value, option.id))}
        onPointerMove={e => {
          if (e.pointerType !== "mouse" || option.disabled || blocked(option.id)) return;
          setActive(option.id);
          if (reduced) return;
          const box = e.currentTarget.getBoundingClientRect();
          drift.jump((e.clientY - box.top - box.height / 2) * .2);
        }} />)}
      {!visible.length && <small>{en ? "No matches" : "没有匹配项"}</small>}
    </div></FlowScrollbar>
  </motion.div>;
}

export function FlowMultiSelect({ name, renderTag, tags = !!renderTag, ...props }: MultiOptions & {
  name?: string; tags?: boolean; renderTag?: (item: Choices["options"][number]) => ReactNode;
}) {
  if (props.maxSelected !== undefined && (!Number.isSafeInteger(props.maxSelected) || props.maxSelected < 0))
    throw new RangeError("maxSelected must be a nonnegative integer.");
  const { label, value, options, disabled, size } = props;
  const { transition, reduced, en, size: globalSize } = useFlow("FlowMultiSelect");
  const [expanded, expand] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const id = useId();
  const open = expanded && !disabled;
  const ids = new Set(value);
  const selected = options.filter(item => ids.has(item.id));
  const summary = selected.length ? `${label} · ${selected.map(item => item.label).join(en ? ", " : "、")}` : label;
  useEffect(() => { if (disabled) expand(false); }, [disabled]);
  return <>
    <button type="button" className="fk-multi-trigger" data-flow-size={size ?? globalSize} ref={anchor} disabled={disabled}
      aria-label={tags ? summary : undefined} aria-expanded={open} aria-controls={open ? id : undefined}
      onClick={() => expand(!open)}
      onKeyDown={e => {
        if (e.key === "ArrowDown") { e.preventDefault(); expand(true); }
        if (e.key === "Escape" && open) { e.stopPropagation(); e.preventDefault(); expand(false); }
      }}>
      {tags ? <span className="fk-multi-tags" aria-hidden>
        <span>{label}</span>
        <AnimatePresence initial={false} mode="popLayout">
          {selected.slice(0, 2).map(item =>
            <motion.span key={item.id} layout={reduced ? false : "position"} transition={transition}
              initial={reduced ? false : { y: 6, scale: .84, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: reduced ? 0 : -5, scale: reduced ? 1 : .84, opacity: 0 }}>
              {renderTag ? renderTag(item) : item.label}
            </motion.span>)}
        </AnimatePresence>
        {selected.length > 2 && <small>+{selected.length - 2}</small>}
      </span> : <span>{summary}</span>}
      <span aria-hidden>{open ? "⌃" : "⌄"}</span>
    </button>
    <AnimatePresence>
      {open && <Options {...props} id={id} anchor={anchor} close={() => expand(false)} />}
    </AnimatePresence>
    {name && selected.map(item => <input type="hidden" key={item.id} name={name} value={item.id}
      disabled={disabled || item.disabled} />)}
  </>;
}
