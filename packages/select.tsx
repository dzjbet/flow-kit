"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useFlow } from "./provider.js";

export function FlowSelect({ label, items, value, onChange, floating = false,
  disabled, disabledIndices = [], name, formValue, placeholder = "请选择" }: {
  label: string;
  items: readonly string[];
  value: number;
  onChange: (index: number) => void;
  floating?: boolean | "reveal";
  disabled?: boolean;
  disabledIndices?: readonly number[];
  name?: string;
  formValue?: string;
  placeholder?: string;
}) {
  const { transition, reduced } = useFlow("FlowSelect");
  const tactile = !reduced;
  const reveal = floating === "reveal" && tactile;
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const available = (i: number) => i >= 0 && i < items.length && !disabledIndices.includes(i);
  function find(start: number, step: 1 | -1) {
    for (let i = start; i >= 0 && i < items.length; i += step) if (available(i)) return i;
    return null;
  }
  const first = find(0, 1);
  const initial = available(value) ? value : first;
  const blocked = disabled || first === null;
  const open = !blocked && cursor !== null && available(cursor);
  const search = useRef({ text: "", time: 0 });
  useLayoutEffect(() => {
    if (!open) {
      search.current.text = "";
      if (cursor !== null) setCursor(null);
    }
  }, [open, cursor]);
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
  }, [floating, open, items.length, reveal]);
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
  }, [floating, tactile, open, cursor, transition, highlight, height, drift]);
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
    if (index !== value) onChange(index);
  }
  return (
    <div ref={root} className="fk-select" data-floating={!!floating} data-reveal={reveal} data-above={above}>
      {name && available(value) &&
        <input type="hidden" name={name} value={formValue ?? items[value]} disabled={blocked} />}
      <button type="button" role="combobox" disabled={blocked}
        aria-label={label} aria-controls={id} aria-expanded={open}
        aria-activedescendant={open ? `${id}-${cursor}` : undefined}
        onClick={() => setCursor(open ? null : initial)}
        onBlur={() => setCursor(null)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
          drift.jump(0);
          switch (e.key) {
            case "ArrowDown":
            case "ArrowUp":
              const step = e.key === "ArrowDown" ? 1 : -1;
              setCursor(open ? find(cursor + step, step) ?? cursor : initial);
              break;
            case "Home": setCursor(first); break;
            case "End": setCursor(find(items.length - 1, -1)); break;
            case "Escape":
              if (!open) return;
              e.stopPropagation();
              setCursor(null);
              break;
            case "Enter":
            case " ":
              if (open) choose(cursor);
              else setCursor(initial);
              break;
            default: {
              if (e.key.length !== 1) return;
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
        {tactile ? (
          <motion.span key={value} initial={{ y: reveal && above ? -8 : 5, opacity: .7 }}
            animate={{ y: 0, opacity: 1 }} transition={transition}>
            {items[value] ?? placeholder}
          </motion.span>
        ) : items[value] ?? placeholder}
        <motion.span className="fk-arrow" aria-hidden initial={false}
          animate={{ rotate: open ? 225 : 45 }} transition={transition} />
      </button>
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
          {items.map((text, i) => (
            <div key={i} id={`${id}-${i}`} role="option" aria-selected={i === value}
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
                animate={{ x: floating && tactile && cursor === i ? 4 : 0 }}>{text}</motion.span>
              <motion.span aria-hidden initial={false} transition={transition}
                animate={{ opacity: i === value ? 1 : 0, scale: i === value || !tactile ? 1 : .65 }}>
                ✓
              </motion.span>
            </div>
          ))}
        </div>
      </motion.div>
      </FlowScrollbar>
    </div>
  );
}
