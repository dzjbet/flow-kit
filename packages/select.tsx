"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { FlowOption } from "./filters.js";
import { FlowButton } from "./index.js";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

type SelectBase = {
  /** Trigger and option size. Inherits provider size (default medium). */
  size?: FlowSize;
  label: string;
  floating?: boolean | "reveal";
  disabled?: boolean;
  name?: string;
  formValue?: string;
  placeholder?: string;
  searchable?: boolean;
};
type IndexSelect = SelectBase & {
  items: readonly string[]; value: number; onChange: (index: number) => void;
  disabledIndices?: readonly number[];
};
type IdSelect<T> = SelectBase & {
  options: readonly T[];
  value: string | null;
  renderOption?: (item: T) => ReactNode;
  getGroup?: (item: T) => string;
  isDisabled?: (item: T) => boolean;
} & ({ clearable: true; onChange: (id: string | null) => void } |
  { clearable?: false; onChange: (id: string) => void }) &
  ({ getValue: (item: T) => string; getLabel: (item: T) => string } |
   { options: readonly (T & FlowOption)[]; getValue?: never; getLabel?: never });

export function FlowSelect(props: IndexSelect): ReactNode;
export function FlowSelect<T = FlowOption>(props: IdSelect<T>): ReactNode;
export function FlowSelect<T>(props: IndexSelect | IdSelect<T>) {
  const { transition, reduced, defaults, en, size } = useFlow("FlowSelect");
  const controlSize = props.size ?? size;
  const { label, floating = defaults.select?.floating ?? false, disabled, name,
    placeholder = en ? "Select" : "请选择", searchable = defaults.select?.searchable } = props;
  const rows = "items" in props
    ? props.items.map((text, i) => ({ id: String(i), label: text, disabled: props.disabledIndices?.includes(i),
      group: undefined, content: text }))
    : props.options.map(item => {
      const option = item as FlowOption;
      const text = props.getLabel ? props.getLabel(item) : option.label;
      return { id: props.getValue ? props.getValue(item) : option.id, label: text,
        disabled: props.isDisabled?.(item) ?? option.disabled, group: props.getGroup?.(item),
        content: props.renderOption?.(item) ?? text };
    });
  const items = rows.map(row => row.label);
  const value = "items" in props ? props.value : rows.findIndex(row => row.id === props.value);
  const formValue = props.formValue ?? ("items" in props ? items[value] : props.value);
  const tactile = !reduced;
  const reveal = floating === "reveal" && tactile;
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [point, setPoint] = useState<string | null>(null);
  const [query, filter] = useState("");
  const term = searchable ? query.trim().toLowerCase() : "";
  const matches = (i: number) => !term || items[i].toLowerCase().includes(term);
  const enabled = (i: number) => !!rows[i] && !rows[i].disabled;
  const available = (i: number) => enabled(i) && matches(i);
  function setCursor(index: number | null) {
    if (index === null) filter("");
    setPoint(index === null ? null : rows[index].id);
  }
  function find(start: number, step: 1 | -1) {
    for (let i = start; i >= 0 && i < items.length; i += step) if (available(i)) return i;
    return null;
  }
  const first = find(0, 1);
  const initial = available(value) ? value : first;
  const blocked = disabled || !rows.some(row => !row.disabled);
  const pointed = rows.findIndex(row => row.id === point);
  const cursor = available(pointed) ? pointed : first ?? -1;
  const open = !blocked && point !== null;
  const order = "options" in props ? JSON.stringify(rows.map(row => row.id)) : "";
  const visible = rows.map((_, i) => i).filter(matches);
  const search = useRef({ text: "", time: 0 });
  useLayoutEffect(() => {
    if (!open) {
      search.current.text = "";
      if (point !== null) setCursor(null);
    }
  }, [open, point]);
  const highlight = useMotionValue(0);
  const height = useMotionValue(0);
  const drift = useMotionValue(0);
  const y = useTransform(() => highlight.get() + drift.get());
  const active = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [above, setAbove] = useState(false);
  useLayoutEffect(() => {
    if (!floating || !open) return;
    const panel = menu.current!;
    const anchor = root.current!;
    let clip = anchor.parentElement;
    while (clip && getComputedStyle(clip).overflowY === "visible") clip = clip.parentElement;
    function place() {
      const box = anchor.getBoundingClientRect();
      const boundary = clip?.getBoundingClientRect();
      const below = Math.min(innerHeight, boundary?.bottom ?? innerHeight) - box.bottom;
      const above = box.top - Math.max(0, boundary?.top ?? 0);
      const up = below < panel.scrollHeight + 12 && above > below;
      setAbove(up);
      panel.style.maxHeight = `${Math.max(48, (up ? above : below) - 16)}px`;
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      // Keep the measured height through exit, especially when opening upwards.
      if (!reveal) panel.style.removeProperty("max-height");
    };
  }, [floating, open, items.length, reveal, term, controlSize]);
  useLayoutEffect(() => {
    if (floating && active.current && menu.current) {
      const el = menu.current;
      const row = active.current;
      if (row.offsetTop < el.scrollTop) el.scrollTop = row.offsetTop;
      else if (row.offsetTop + row.offsetHeight > el.scrollTop + el.clientHeight)
        el.scrollTop = row.offsetTop + row.offsetHeight - el.clientHeight;
    }
    if (!tactile) return;
    const row = active.current;
    animate(highlight, row?.offsetTop ?? 0, transition);
    animate(height, row?.offsetHeight ?? 0, transition);
    if (!open) drift.jump(0);
  }, [floating, tactile, open, cursor, transition, highlight, height, drift, term, order, controlSize]);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setCursor(null);
    }
    const close = () => setCursor(null);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("blur", close);
    };
  }, [open]);

  function choose(index: number) {
    if (!open || !available(index)) return;
    setCursor(null);
    if (index !== value) {
      if ("items" in props) props.onChange(index);
      else props.onChange(rows[index].id);
    }
  }
  return (
    <div ref={root} className="fk-select" data-flow-size={controlSize} data-floating={!!floating} data-reveal={reveal} data-above={above}
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).getAttribute("role") !== "combobox" || blocked) return;
          if (e.nativeEvent.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
          drift.jump(0);
          switch (e.key) {
            case "ArrowDown":
            case "ArrowUp":
              const step = e.key === "ArrowDown" ? 1 : -1;
              if (!open) setCursor(initial);
              else if (cursor >= 0) setCursor(find(cursor + step, step) ?? cursor);
              break;
            case "Home": if (searchable) return; setCursor(first); break;
            case "End": if (searchable) return; setCursor(find(items.length - 1, -1)); break;
            case "Escape":
              if (!open) return;
              e.stopPropagation();
              setCursor(null);
              break;
            case "Enter":
            case " ":
              if (searchable && e.key === " ") return;
              if (open) choose(cursor);
              else setCursor(initial);
              break;
            default: {
              if (searchable || e.key.length !== 1) return;
              const key = e.key.toLowerCase();
              const previous = search.current;
              const text = e.timeStamp - previous.time < 600 ? previous.text + key : key;
              const match = (prefix: string) => items.findIndex((item, i) =>
                available(i) && item.toLowerCase().startsWith(prefix));
              const index = match(text);
              search.current = { text: index < 0 ? key : text, time: e.timeStamp };
              const next = index < 0 ? match(key) : index;
              if (next >= 0) setCursor(next);
            }
          }
          e.preventDefault();
        }}>
      {name && enabled(value) && <input type="hidden" name={name} value={formValue ?? ""} disabled={blocked} />}
      {searchable ? <input className="fk-select-query" role="combobox" disabled={blocked} autoComplete="off"
        aria-label={label} aria-controls={id} aria-expanded={open} aria-autocomplete="list"
        aria-activedescendant={open && cursor >= 0 ? `${id}-${cursor}` : undefined}
        placeholder={items[value] ?? placeholder} value={open ? query : items[value] ?? ""}
        onFocus={e => e.currentTarget.select()}
        onClick={() => { if (!open) setCursor(initial); }}
        onBlur={() => setCursor(null)}
        onChange={e => { filter(e.target.value); if (!open) setCursor(initial); }} /> :
      <button type="button" role="combobox" disabled={blocked}
        aria-label={label} aria-controls={id} aria-expanded={open}
        aria-activedescendant={open ? `${id}-${cursor}` : undefined}
        onClick={() => setCursor(open ? null : initial)}
        onBlur={() => setCursor(null)}>
        {tactile ? (
          <motion.span key={value} initial={{ y: reveal && above ? -8 : 5, opacity: .7 }}
            animate={{ y: 0, opacity: 1 }} transition={transition}>
            {items[value] ?? placeholder}
          </motion.span>
        ) : <span>{items[value] ?? placeholder}</span>}
        <motion.span className="fk-arrow" aria-hidden initial={false}
          animate={{ rotate: open ? 225 : 45 }} transition={transition} />
      </button>}
      {"options" in props && props.clearable && props.value !== null &&
        <span className="fk-select-clear"><FlowButton iconOnly size={controlSize} variant="ghost" disabled={disabled}
          aria-label={`${en ? "Clear " : "清空"}${label}`} onClick={() => {
            setCursor(null);
            root.current?.querySelector<HTMLElement>('[role=combobox]')?.focus();
            props.onChange(null);
          }}>×</FlowButton></span>}
      <FlowScrollbar className="fk-select-scroll">
      <motion.div key={String(floating)} ref={menu} role="listbox" id={id} aria-label={label}
        inert={!open} aria-hidden={!open} initial={false}
        animate={floating ? {
          opacity: open ? 1 : 0, scale: open || reduced ? 1 : reveal ? .98 : .95,
          scaleY: reveal && !open ? .84 : 1,
          y: open || reduced || reveal ? 0 : above ? 7 : -7,
          "--fk-cut": reveal && !open ? "84%" : "-48%",
        } : { height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={transition}>
        <div className="fk-options" onPointerLeave={() => {
          if (tactile) animate(drift, 0, transition);
        }}>
          {tactile && <motion.div className="fk-selection" style={{ y, height }} />}
          {!visible.length && <small role="status">{en ? "No matches" : "没有匹配项"}</small>}
          {visible.map((i, n) => {
            const row = rows[i];
            return <Fragment key={row.id}>
            {row.group && rows[visible[n - 1]]?.group !== row.group &&
              <small className="fk-option-group" aria-hidden>{row.group}</small>}
            <div id={`${id}-${i}`} role="option" aria-selected={i === value} aria-label={row.label}
              aria-disabled={!available(i)}
              ref={open && cursor === i ? active : null}
              onMouseDown={(e) => e.preventDefault()}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse" || !available(i)) return;
                setCursor(i);
                if (tactile) {
                  const box = e.currentTarget.getBoundingClientRect();
                  drift.jump((e.clientY - box.top - box.height / 2) * .2);
                }
              }}
              onClick={() => choose(i)}>
              {!tactile && cursor === i && <div className="fk-selection" />}
              <motion.span initial={false} transition={transition}
                animate={{ x: floating && tactile && cursor === i ? 4 : 0 }}>{row.content}</motion.span>
              <motion.span aria-hidden initial={false} transition={transition}
                animate={{ opacity: i === value ? 1 : 0, scale: i === value || !tactile ? 1 : .65 }}>
                ✓
              </motion.span>
            </div>
          </Fragment>;
          })}
        </div>
      </motion.div>
      </FlowScrollbar>
    </div>
  );
}
