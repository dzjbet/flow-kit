"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { FlowDialog } from "./overlays.js";
import { MenuHighlight } from "./menu-highlight.js";
import { useFlowSettings, type FlowSize } from "./provider.js";

export type CommandItem = {
  id: string;
  label: string;
  keywords?: string;
  disabled?: boolean;
  children?: readonly CommandItem[];
};

type Commands = {
  size?: FlowSize;
  items: readonly CommandItem[];
  itemName?: string;
  onSelect: (id: string) => void;
};

function CommandList({ items, itemName: name, onSelect, size }: Commands) {
  const { locale, size: inherited } = useFlowSettings();
  const en = locale === "en-US";
  const itemName = name ?? (en ? "commands" : "命令");
  const searchLabel = `${en ? "Search " : "搜索"}${itemName}`;
  const id = useId();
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
  const index = current ? matches.indexOf(current) : -1;
  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useLayoutEffect(() => {
    if (current) document.getElementById(`${id}-${index}`)?.scrollIntoView({ block: "nearest" });
  }, [current?.id, index, query, depth]);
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
  return <div className="fk-command" data-flow-size={size ?? inherited} onKeyDown={e => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === "Escape" && depth) {
      e.preventDefault();
      e.stopPropagation();
      navigate(path.slice(0, depth - 1));
    }
  }}>
    {depth > 0 && <button type="button" onClick={() => navigate(path.slice(0, depth - 1))}>← {title}</button>}
    <input ref={input} role="combobox" aria-label={searchLabel} placeholder={`${searchLabel}…`} autoComplete="off"
      aria-expanded="true" aria-autocomplete="list" aria-controls={id}
      aria-activedescendant={current ? `${id}-${index}` : undefined}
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
    <FlowScrollbar><div role="listbox" aria-label={title || itemName} id={id}>
      {current && <MenuHighlight index={index} />}
      {matches.map((item, i) => <div key={item.id} id={`${id}-${i}`} role="option"
        aria-selected={item === current} aria-disabled={!!item.disabled}
        onPointerMove={e => { if (!item.disabled && e.pointerType === "mouse") setActive(item.id); }}
        onMouseDown={e => e.preventDefault()} onClick={() => choose(item)}>
        {item.label}{item.children && <span aria-hidden>›</span>}
      </div>)}
    </div></FlowScrollbar>
    {!matches.length && <p role="status">{en ? "No matching " : "没有匹配的"}{itemName}</p>}
  </div>;
}

export function FlowCommand({ label, trigger, open, onChange, shortcut, items, itemName, onSelect, size }: Commands & {
  label: string;
  trigger?: ReactNode;
  open: boolean;
  onChange: (open: boolean) => void;
  shortcut?: boolean;
}) {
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
  return <FlowDialog label={label} triggerSize={size} trigger={trigger} open={open} onChange={onChange} fromTrigger={false}>
    <CommandList size={size} items={items} itemName={itemName} onSelect={key => { onChange(false); onSelect(key); }} />
  </FlowDialog>;
}
