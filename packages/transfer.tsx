"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { useId, useState } from "react";
import { motion } from "motion/react";
import { FlowButton } from "./index.js";
import { FlowCheckbox } from "./checkbox.js";
import { changeSubset, toggleChoice, type Choices } from "./filters.js";
import { useFlow } from "./provider.js";

export function FlowTransfer({ label, options, value, onChange, disabled, size }: Choices) {
  const group = useId();
  const { transition, reduced, en, size: inherited } = useFlow("FlowSelector");
  const [checked, mark] = useState<string[]>([]);
  const selected = new Set(value);
  const pending = new Set(checked);
  return <div className="fk-transfer" data-flow-size={size ?? inherited} role="group" aria-label={label}
    onKeyDown={e => {
      if (checked.length && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); mark([]); }
    }}>
    {[false, true].map(right => {
      const rows = options.filter(row => selected.has(row.id) === right);
      const ids = rows.filter(row => !row.disabled).map(row => row.id);
      const moves = ids.filter(id => pending.has(id));
      const title = en ? right ? "Selected" : "Available" : right ? "已选" : "可选";
      return <section key={String(right)}>
        <FlowCheckbox size={size} label={`${title} ${rows.length}`} disabled={disabled || !ids.length}
          checked={!!ids.length && moves.length === ids.length} indeterminate={!!moves.length && moves.length < ids.length}
          onChange={next => mark(changeSubset(checked, ids, next))} />
        <FlowScrollbar><motion.div layoutScroll>
          {rows.map(row => <motion.div key={row.id} layout={reduced ? false : "position"}
            layoutId={reduced ? undefined : `${group}-${row.id}`} transition={transition}>
            <FlowCheckbox size={size} label={row.label} checked={!row.disabled && pending.has(row.id)}
              disabled={disabled || row.disabled} onChange={() => mark(toggleChoice(checked, row.id))} />
          </motion.div>)}
        </motion.div></FlowScrollbar>
        <FlowButton size={size} variant="secondary" disabled={disabled || !moves.length} onClick={() => {
          mark(changeSubset(checked, moves, false));
          onChange(changeSubset(value, moves, !right));
        }}>{en ? right ? "← Remove" : "Add →" : right ? "← 移出" : "加入 →"}</FlowButton>
      </section>;
    })}
  </div>;
}
