"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useFlow } from "./provider.js";

export type TreeItem = { id: string; label: string; children?: TreeItem[] };
type Entry = { item: TreeItem; depth: number; parent: TreeItem | null; index: number };
type Target = { parent: TreeItem | null; index: number };
const pitch = 50;

function flatten(items: TreeItem[], parent: TreeItem | null = null, depth = 0): Entry[] {
  return items.flatMap((item, index): Entry[] => [
    { item, parent, depth, index },
    ...flatten(item.children ?? [], item, depth + 1),
  ]);
}

export function SortableTree({ items, onChange }: {
  items: TreeItem[];
  onChange: (next: TreeItem[]) => void;
}) {
  const { transition, reduced } = useFlow();
  const root = useRef<HTMLDivElement>(null);
  const rows = flatten(items);
  const [drag, setDrag] = useState<{
    pointer: number; source: number; start: number; offset: number; slot: number;
    destination: Target | null; snapshot: TreeItem[];
  } | null>(null);
  const [message, announce] = useState("");
  const active = drag?.snapshot === items ? drag : null;
  useEffect(() => {
    setDrag(null);
    const cancel = () => setDrag(null);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") cancel(); };
    window.addEventListener("keydown", key);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
    };
  }, [items]);

  function commit(source: Entry, target: Target) {
    const index = target.index - Number(target.parent === source.parent && target.index > source.index);
    if (target.parent === source.parent && index === source.index) return;
    // Destination indexes refer to the original siblings, before removal.
    function rebuild(nodes: TreeItem[], parent: TreeItem | null): TreeItem[] {
      const next = nodes.filter(item => item !== source.item).map(item =>
        item.children ? { ...item, children: rebuild(item.children, item) } : item);
      if (target.parent === parent) next.splice(index, 0, source.item);
      return next;
    }
    onChange(rebuild(items, null));
    announce(`${source.item.label} → ${target.parent?.label ?? "根目录"}，第 ${index + 1} 项`);
  }

  // A fixed hit grid stays still while other rows make room.
  function preview(x: number, y: number) {
    const box = root.current!.getBoundingClientRect();
    const source = active!.source;
    const offset = y - active!.start;
    const none = { destination: null, slot: -1, offset };
    if (x < box.left || x > box.right || y < box.top || y >= box.bottom) return none;
    const line = (y - box.top) / pitch;
    const at = Math.floor(line);
    const row = rows[at];
    if (!row || at === source) return none;
    // Descendants are contiguous in the flattened preorder.
    if (at > source && !rows.slice(source + 1, at + 1).some(r => r.depth <= rows[source].depth))
      return none;
    const part = line - at;
    if (row.item.children && part >= .22 && part <= .78)
      return { offset, slot: at + 1, destination: { parent: row.item, index: 0 } };
    const after = part > .5;
    let slot = at;
    if (after) {
      slot++;
      while (slot < rows.length && rows[slot].depth > row.depth) slot++;
    }
    return { offset, slot, destination: { parent: row.parent, index: row.index + Number(after) } };
  }

  return <div className="fk-tree" ref={root} role="list">
    <span role="status" className="fk-sr">{message}</span>
    {active?.destination && <div className="fk-tree-line" style={{ top: active.slot * pitch }} />}
    {rows.map((row, i) => {
      const { item, depth, parent, index } = row;
      const held = active?.source === i;
      const siblings = parent?.children ?? items;
      const gap = active?.destination && !reduced ? (i < active.slot ? -4 : 4) : 0;
      return <motion.div key={item.id} role="listitem" layout={reduced ? false : "position"}
        className="fk-branch" data-target={active?.destination?.parent === item}
        style={{ paddingLeft: depth * 18, height: pitch, zIndex: held ? 2 : 0 }}
        initial={false} animate={{ y: held ? active.offset : gap, opacity: held ? .72 : 1 }}
        transition={held ? { duration: 0 } : transition}>
        <button type="button" aria-label={`移动 ${item.label}`}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0 || active) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag({ pointer: e.pointerId, start: e.clientY, source: i, snapshot: items,
              offset: 0, slot: -1, destination: null });
          }}
          onPointerMove={e => {
            if (held && active.pointer === e.pointerId)
              setDrag({ ...active, ...preview(e.clientX, e.clientY) });
          }}
          onPointerUp={e => {
            if (!held || active.pointer !== e.pointerId) return;
            const { destination } = preview(e.clientX, e.clientY);
            setDrag(null);
            if (destination && Math.abs(e.clientY - active.start) > 4) commit(row, destination);
          }}
          onLostPointerCapture={e => { if (active?.pointer === e.pointerId) setDrag(null); }}
          onKeyDown={e => {
            if (active || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
            e.preventDefault();
            const prev = siblings[index - 1];
            if (e.key === "ArrowUp" && prev) commit(row, { parent, index: index - 1 });
            if (e.key === "ArrowDown" && index + 1 < siblings.length) commit(row, { parent, index: index + 2 });
            if (e.key === "ArrowRight" && prev?.children)
              commit(row, { parent: prev, index: prev.children.length });
            if (e.key === "ArrowLeft" && parent) {
              const up = rows.find(r => r.item === parent)!;
              commit(row, { parent: up.parent, index: up.index + 1 });
            }
          }}>⠿</button>
        <span aria-hidden>{item.children ? "▾" : "♪"}</span>
        <span>{item.label}</span>
      </motion.div>;
    })}
  </div>;
}
