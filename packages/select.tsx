"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useFlow } from "./provider.js";

export function FlowSelect({ label, items, value, onChange, refined = false }: {
  label: string;
  items: readonly string[];
  value: number;
  onChange: (index: number) => void;
  refined?: boolean;
}) {
  const { transition, reduced } = useFlow();
  const tactile = refined && !reduced;
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const open = cursor !== null && cursor < items.length;
  const highlight = useMotionValue(0);
  const height = useMotionValue(0);
  const drift = useMotionValue(0);
  const y = useTransform(() => highlight.get() + drift.get());
  const active = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!tactile) return;
    const row = active.current;
    animate(highlight, row?.offsetTop ?? 0, transition);
    animate(height, row?.offsetHeight ?? 0, transition);
    if (!open) drift.jump(0);
  }, [tactile, open, cursor, transition, highlight, height, drift]);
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
    setCursor(null);
    if (index !== value) onChange(index);
  }
  return (
    <div ref={root} className="fk-select">
      <button type="button" role="combobox" disabled={!items.length}
        aria-label={label} aria-controls={id} aria-expanded={open}
        aria-activedescendant={open ? `${id}-${cursor}` : undefined}
        onClick={() => setCursor(open ? null : value)}
        onBlur={() => setCursor(null)}
        onKeyDown={(e) => {
          drift.jump(0);
          switch (e.key) {
            case "ArrowDown":
            case "ArrowUp":
              setCursor(open ? Math.max(0, Math.min(items.length - 1,
                cursor + (e.key === "ArrowDown" ? 1 : -1))) : value);
              break;
            case "Home": setCursor(0); break;
            case "End": setCursor(items.length - 1); break;
            case "Escape":
              if (!open) return;
              e.stopPropagation();
              setCursor(null);
              break;
            case "Enter":
            case " ":
              if (open) choose(cursor);
              else setCursor(value);
              break;
            default: return;
          }
          e.preventDefault();
        }}>
        {tactile ? (
          <motion.span key={value} initial={{ y: 5, opacity: .7 }}
            animate={{ y: 0, opacity: 1 }} transition={transition}>
            {items[value]}
          </motion.span>
        ) : items[value]}
        <motion.span className="fk-arrow" aria-hidden initial={false}
          animate={{ rotate: open ? 225 : 45 }} transition={transition} />
      </button>
      <motion.div role="listbox" id={id} aria-label={label}
        inert={!open} aria-hidden={!open} initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={transition}>
        <div className="fk-options" onPointerLeave={() => {
          if (tactile) animate(drift, 0, transition);
        }}>
          {tactile && <motion.div className="fk-selection" style={{ y, height }} />}
          {items.map((text, i) => (
            <div key={i} id={`${id}-${i}`} role="option" aria-selected={i === value}
              ref={cursor === i ? active : null}
              onMouseDown={(e) => e.preventDefault()}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                setCursor(i);
                if (tactile) {
                  const box = e.currentTarget.getBoundingClientRect();
                  drift.jump((e.clientY - box.top - box.height / 2) * .2);
                }
              }}
              onClick={() => choose(i)}>
              {!tactile && cursor === i && <motion.div className="fk-selection"
                layoutId={id} transition={transition} />}
              <span>{text}</span>
              {i === value && <span aria-hidden>✓</span>}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
