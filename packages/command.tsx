"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { FlowDialog } from "./overlays.js";
import { useFlow } from "./provider.js";

export type CommandItem = {
  id: string;
  label: string;
  keywords?: string;
  disabled?: boolean;
  children?: readonly CommandItem[];
};

type Commands = {
  items: readonly CommandItem[];
  onSelect: (id: string) => void;
};

function CommandList({ id, items, onSelect }: Commands & { id: string }) {
  const { reduced, transition } = useFlow("FlowContextMenu");
  const input = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  let level = items;
  let title = "";
  let depth = 0;
  for (const key of path) {
    const group = level.find(item => item.id === key && !item.disabled);
    if (!group?.children) break;
    level = group.children;
    title = group.label;
    depth++;
  }
  const term = query.trim().toLowerCase();
  const matches = level.filter(item => `${item.label} ${item.keywords ?? ""}`.toLowerCase().includes(term));
  const enabled = matches.filter(item => !item.disabled);
  const current = enabled.find(item => item.id === active) ?? enabled[0];
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useLayoutEffect(() => {
    if (current) document.getElementById(`${id}-${matches.indexOf(current)}`)?.scrollIntoView({ block: "nearest" });
  }, [current?.id, query, depth]);
  function navigate(next: string[]) {
    setPath(next);
    setActive("");
    setQuery("");
    input.current?.focus();
  }
  function choose(item: CommandItem) {
    if (item.disabled) return;
    if (item.children) navigate([...path.slice(0, depth), item.id]);
    else onSelect(item.id);
  }
  return <div className="fk-command" onKeyDown={e => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "Escape" && depth) {
      e.preventDefault();
      e.stopPropagation();
      navigate(path.slice(0, depth - 1));
    }
  }}>
    {depth > 0 && <button type="button" onClick={() => navigate(path.slice(0, depth - 1))}>← {title}</button>}
    <input ref={input} role="combobox" aria-label="搜索命令" placeholder="搜索命令…" autoComplete="off"
      aria-expanded="true" aria-autocomplete="list" aria-controls={id}
      aria-activedescendant={current ? `${id}-${matches.indexOf(current)}` : undefined}
      value={query} onChange={e => { setQuery(e.target.value); setActive(""); }}
      onKeyDown={e => {
        if (e.nativeEvent.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter") {
          e.preventDefault();
          if (current && !e.repeat) choose(current);
        } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          if (current) setActive(enabled[(enabled.indexOf(current) + (e.key === "ArrowUp" ? -1 : 1) + enabled.length) % enabled.length].id);
        }
      }} />
    <div role="listbox" aria-label={title || "命令"} id={id}>
      {matches.map((item, i) => <div key={item.id} id={`${id}-${i}`} role="option"
        aria-selected={item === current} aria-disabled={!!item.disabled}
        onPointerMove={e => { if (!item.disabled && e.pointerType === "mouse") setActive(item.id); }}
        onMouseDown={e => e.preventDefault()} onClick={() => choose(item)}>
        {item === current && <motion.span className="fk-menu-highlight" aria-hidden
          layoutId={reduced ? undefined : id} transition={transition} />}
        {item.label}{item.children && <span aria-hidden>›</span>}
      </div>)}
    </div>
    {!matches.length && <p role="status">没有匹配的命令</p>}
  </div>;
}

export function FlowCommand({ label, trigger, open, onChange, shortcut, items, onSelect }: Commands & {
  label: string;
  trigger?: ReactNode;
  open: boolean;
  onChange: (open: boolean) => void;
  shortcut?: boolean;
}) {
  // Keep the highlight identity across openings, while resetting the query on close.
  const id = useId();
  useEffect(() => {
    if (!shortcut) return;
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey ||
          e.key.toLowerCase() !== "k" || (!open && document.querySelector("dialog[open]"))) return;
      e.preventDefault();
      if (!open && !e.repeat) onChange(true);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [shortcut, open, onChange]);
  return <FlowDialog label={label} trigger={trigger} open={open} onChange={onChange} fromTrigger={false}>
    <CommandList id={id} items={items} onSelect={key => { onChange(false); onSelect(key); }} />
  </FlowDialog>;
}
