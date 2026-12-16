"use client";
import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

export function FlowSelect({ label, items, value, onChange }: {
  label: string;
  items: readonly string[];
  value: number;
  onChange: (index: number) => void;
}) {
  const { transition } = useFlow();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const open = cursor !== null && cursor < items.length;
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
        {items[value]}
        <motion.span aria-hidden initial={false}
          animate={{ rotate: open ? 225 : 45 }} transition={transition} />
      </button>
      <motion.div role="listbox" id={id} aria-label={label}
        inert={!open} aria-hidden={!open} initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={transition}>
        <div className="fk-options">
          {items.map((text, i) => (
            <div key={i} id={`${id}-${i}`} role="option" aria-selected={i === value}
              onMouseDown={(e) => e.preventDefault()}
              onPointerMove={(e) => { if (e.pointerType === "mouse") setCursor(i); }}
              onClick={() => choose(i)}>
              {cursor === i && <motion.div className="fk-selection"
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
