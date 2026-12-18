"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { FlowButton, FlowDisclosure } from "./index.js";
import { FlowPopover } from "./popover.js";
import { useFlow, useFlowSettings, type FlowSize } from "./provider.js";
import type { FlowOption } from "./filters.js";

export type FlowBranch = FlowOption & { children?: readonly FlowBranch[] };
type BranchProps = {
  size?: FlowSize;
  label: string; options: readonly FlowBranch[]; value: string; onChange: (id: string) => void;
};

function pathTo(options: readonly FlowBranch[], id: string): FlowBranch[] {
  for (const item of options) {
    if (item.id === id) return [item];
    if (item.children) {
      const tail = pathTo(item.children, id);
      if (tail.length) return [item, ...tail];
    }
  }
  return [];
}

export function FlowCascader({ label, options, value, onChange, size }: BranchProps) {
  const [parent, setParent] = useState<string | null>(null);
  const [cursor, point] = useState("");
  const [hover, preview] = useState<number | null>(null);
  const { transition, en, size: inherited } = useFlow("FlowSelector");
  const list = useRef<HTMLDivElement>(null);
  const selected = useMemo(() => pathTo(options, value), [options, value]);
  const path = useMemo(() => parent ? pathTo(options, parent) : [], [options, parent]);
  const rows = path.some(n => n.disabled) ? [] : path.at(-1)?.children ?? options;
  const active = rows.findIndex(row => !row.disabled && row.id === cursor);
  const current = active < 0 ? rows.findIndex(row => !row.disabled) : active;
  useLayoutEffect(() => {
    preview(null);
    if (parent !== null) list.current?.querySelector<HTMLButtonElement>("button[tabindex='0']")?.focus();
  }, [parent]);
  function back() {
    point(parent!);
    setParent(path.at(-2)?.id ?? "");
  }
  return <FlowPopover triggerSize={size} label={label} trigger={`${label} · ${selected.map(n => n.label).join(" / ") || (en ? "Select" : "请选择")}`}
    open={parent !== null} onChange={open => { point(selected[0]?.id ?? ""); setParent(open ? "" : null); }}>
    {path.length > 0 && <FlowButton variant="ghost" size={size} onClick={back}>‹ {en ? "Back" : "返回"} {path.at(-1)?.label}</FlowButton>}
    <FlowScrollbar size={size}><div ref={list} className="fk-choice-list" data-flow-size={size ?? inherited} onKeyDown={e => {
      preview(null);
      const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
      const i = buttons.indexOf(e.target as HTMLButtonElement);
      if (e.key === "ArrowLeft" && parent) back();
      else if (e.key === "ArrowRight" && rows[current]?.children?.length) buttons[i]?.click();
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") buttons[i + (e.key === "ArrowDown" ? 1 : -1)]?.focus();
      else return;
      e.preventDefault();
    }} onPointerLeave={() => preview(null)}>
      {current >= 0 && <motion.span initial={false} aria-hidden animate={{ y: `${(hover ?? current) * 100}%` }} transition={transition} />}
      {rows.map((row, i) => <button type="button" key={row.id} disabled={row.disabled} tabIndex={i === current ? 0 : -1}
        onFocus={() => point(row.id)} onPointerEnter={e => { if (!row.disabled && e.pointerType === "mouse") preview(i); }}
        onClick={() => {
          if (row.children?.length) { point(selected[path.length + 1]?.id ?? ""); setParent(row.id); }
          else { setParent(null); if (row.id !== value) onChange(row.id); }
        }}>
        {row.label}<span aria-hidden>{row.children?.length ? "›" : row.id === value ? "✓" : ""}</span>
      </button>)}
    </div></FlowScrollbar>
  </FlowPopover>;
}

export function FlowTreeSelect({ label, options, value, onChange, size }: BranchProps) {
  const en = useFlowSettings().locale === "en-US";
  const [expanded, expand] = useState<string[] | null>(null);
  const selected = useMemo(() => pathTo(options, value), [options, value]);
  function render(nodes: readonly FlowBranch[]): React.ReactNode {
    return nodes.map(node => {
      const open = expanded?.includes(node.id) ?? false;
      if (node.disabled) return <FlowButton key={node.id} size={size} variant="ghost" disabled>{node.label}</FlowButton>;
      if (node.children?.length) return <FlowDisclosure key={node.id} size={size} title={node.label} spatial open={open}
        onChange={next => expand(ids => !ids ? null : next ? [...ids, node.id] : ids.filter(id => id !== node.id))}>
        {render(node.children)}
      </FlowDisclosure>;
      return <FlowButton key={node.id} size={size} variant={node.id === value ? "secondary" : "ghost"}
        aria-pressed={node.id === value} onClick={() => {
          expand(null);
          if (node.id !== value) onChange(node.id);
        }}>{node.label}{node.id === value && <span aria-hidden> ✓</span>}</FlowButton>;
    });
  }
  return <FlowPopover triggerSize={size} label={label} trigger={`${label} · ${selected.at(-1)?.label ?? (en ? "Select" : "请选择")}`}
    open={expanded !== null} onChange={next => expand(next ? selected.slice(0, -1).map(n => n.id) : null)}>
    <div className="fk-tree-select">{expanded && render(options)}</div>
  </FlowPopover>;
}
