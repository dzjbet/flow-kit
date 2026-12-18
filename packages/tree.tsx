"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

export type TreeItem = { id: string; label: string; children?: TreeItem[] };
type Entry = { item: TreeItem; depth: number; parent: TreeItem | null; index: number; span: number };
type Target = { parent: TreeItem | null; index: number };
const pitches = { mini: 32, small: 40, medium: 50, large: 60 };

function flatten(items: TreeItem[], collapsed: Set<string>) {
  const rows: Entry[] = [];
  function visit(nodes: TreeItem[], parent: TreeItem | null, depth: number) {
    let last = rows.length;
    nodes.forEach((item, index) => {
      const start = last = rows.length;
      const entry = { item, parent, depth, index, span: 0 };
      rows.push(entry);
      if (item.children?.length && !collapsed.has(item.id))
        entry.span = visit(item.children, item, depth + 1) - start;
    });
    return last;
  }
  visit(items, null, 0);
  return rows;
}

function Branch(props: ComponentProps<typeof motion.div>) {
  const present = useIsPresent();
  return <motion.div {...props} inert={!present} aria-hidden={!present} />;
}

export function SortableTree({ items, onChange, collapse, magnetic = false, size }: {
  size?: FlowSize;
  items: TreeItem[];
  onChange: (next: TreeItem[]) => void;
  collapse?: { ids: readonly string[]; onChange: (ids: string[]) => void };
  magnetic?: boolean;
}) {
  const { transition, reduced, en, size: inherited } = useFlow("SortableTree");
  const controlSize = size ?? inherited;
  const pitch = pitches[controlSize];
  const rootLabel = en ? "Root" : "根目录";
  const root = useRef<HTMLDivElement>(null);
  const collapsed = useMemo(() => new Set(collapse?.ids), [collapse?.ids]);
  const base = useMemo(() => flatten(items, collapsed), [items, collapsed]);
  const [drag, setDrag] = useState<{
    pointer: number; source: TreeItem; start: number; startX: number; offset: number; slot: number;
    destination: Target | null; snapshot: Entry[]; opened: Set<string>;
    top: number; anchor: number; shift: number; lastX: number;
  } | null>(null);
  const [message, announce] = useState("");
  const active = drag?.snapshot === base ? drag : null;
  const opened = active?.opened;
  const rows = useMemo(() => opened?.size
    ? flatten(items, new Set([...collapsed].filter(id => !opened.has(id)))) : base,
    [items, collapsed, base, opened]);
  const source = active ? rows.findIndex(row => row.item === active.source) : -1;
  const end = active ? subtreeEnd(source) : -1;
  const hover = active?.destination?.parent;
  const peek = magnetic && active && Math.abs(active.offset) > 4 &&
    hover?.children?.length && collapsed.has(hover.id) && !opened?.has(hover.id)
    ? hover.id : null;
  useEffect(() => {
    if (!peek) return;
    const timer = setTimeout(() => setDrag(g => g?.destination?.parent?.id === peek
      ? { ...g, opened: new Set(g.opened).add(peek) } : g), 440);
    return () => clearTimeout(timer);
  }, [peek]);
  // New visible rows can shift both the source index and the container itself.
  useLayoutEffect(() => {
    if (!opened?.size) return;
    const top = root.current!.getBoundingClientRect().top + source * pitch;
    setDrag(g => g ? { ...g, shift: g.top - top } : null);
  }, [opened, source, pitch]);
  useLayoutEffect(() => setDrag(null), [pitch]);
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
  }, [base, magnetic]);

  function toggle(id: string) {
    if (!collapse) return;
    collapse.onChange(collapsed.has(id) ? collapse.ids.filter(key => key !== id) : [...collapse.ids, id]);
  }

  function subtreeEnd(at: number) {
    let end = at + 1;
    while (end < rows.length && rows[end].depth > rows[at].depth) end++;
    return end;
  }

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
    if (collapse && target.parent && (opened?.size || collapsed.has(target.parent.id))) {
      const parents = new Map(rows.map(row => [row.item, row.parent]));
      const path = new Set<string>();
      for (let node: TreeItem | null = target.parent; node; node = parents.get(node) ?? null)
        path.add(node.id);
      const next = collapse.ids.filter(id => !path.has(id));
      if (next.length !== collapse.ids.length) collapse.onChange(next);
    }
    announce(`${source.item.label} → ${target.parent?.label ?? rootLabel}${en ? `, item ${index + 1}` : `，第 ${index + 1} 项`}`);
  }

  // A fixed hit grid stays still while other rows make room.
  function preview(x: number, y: number) {
    const box = root.current!.getBoundingClientRect();
    const offset = y - active!.start;
    const dx = x - active!.startX;
    const shift = active!.top - box.top - source * pitch;
    const none = { destination: null, slot: -1, offset, shift };
    if (x < box.left || x > box.right || y < box.top || y >= box.bottom) return none;
    const line = (y - box.top) / pitch;
    const at = Math.floor(line);
    const row = rows[at];
    if (!row) return none;
    if (magnetic && at === source) {
      const previous = (row.parent?.children ?? items)[row.index - 1];
      if (dx >= 26 && previous?.children) {
        return { offset, shift, slot: source, destination: { parent: previous, index: previous.children.length } };
      }
      if (dx <= -24 && row.parent) {
        const up = rows.findIndex(r => r.item === row.parent);
        return { offset, shift, slot: subtreeEnd(up), destination: { parent: rows[up].parent, index: rows[up].index + 1 } };
      }
    }
    if (at >= source && at < end) return none;
    const part = line - at;
    if (row.item.children && part >= .22 && part <= .78)
      return { offset, shift, slot: at + 1, destination: { parent: row.item, index: 0 } };
    const after = part > .5;
    const slot = after ? subtreeEnd(at) : at;
    return { offset, shift, slot, destination: { parent: row.parent, index: row.index + Number(after) } };
  }

  const destination = active?.destination;
  const level = destination?.parent ? rows.find(r => r.item === destination.parent)!.depth + 1 : 0;
  const tactile = magnetic && !reduced;
  return <motion.div className="fk-tree" data-flow-size={controlSize} ref={root} role="list" initial={false}
    animate={{ height: rows.length * pitch }} transition={active ? { duration: 0 } : transition}>
    <span role="status" className="fk-sr">{message}</span>
    {active?.destination && <motion.div className="fk-tree-line" initial={false} transition={tactile ? transition : { duration: 0 }}
      animate={{ left: magnetic ? level * 18 : 0, top: active.slot * pitch }} />}
    <AnimatePresence initial={false} mode="popLayout">
    {rows.map((row, i) => {
      const { item, depth, parent, index } = row;
      const held = active && source === i;
      const moving = active && i >= source && i < end;
      const folded = collapsed.has(item.id) && !opened?.has(item.id);
      const siblings = parent?.children ?? items;
      const gap = active?.destination && !reduced ? (i < active.slot ? -1 : 1) *
        (magnetic ? Math.max(0, 13 - 6 * Math.abs(i + .5 - active.slot)) : 4) : 0;
      const lifted = moving && tactile;
      return <Branch key={item.id} role="listitem" layout={reduced ? false : "position"}
        className="fk-branch" data-target={destination?.parent === item} data-lifted={!!lifted}
        style={{ paddingLeft: depth * 18, height: pitch, zIndex: moving ? 2 : 0,
          originX: lifted ? active.anchor : .5, originY: lifted ? .5 + source - i : .5 }}
        initial={reduced || active ? false : { y: -14, opacity: 0 }}
        exit={{ opacity: 0, y: reduced ? 0 : -12, transition: { duration: reduced ? 0 : .14 } }}
        animate={{
          y: moving ? active.offset + active.shift : gap,
          x: lifted && destination ? (level - rows[source].depth) * 18 : 0,
          rotate: lifted ? (.5 - active.anchor) * 2.4 : 0,
          scale: lifted ? 1.02 : 1, opacity: moving ? magnetic ? .92 : .78 : 1,
        }}
        transition={moving ? { ...transition, y: { duration: 0 }, layout: { duration: 0 } } : transition}>
        {item.children && <motion.i aria-hidden className="fk-tree-stem"
          style={{ left: depth * 18 + 10, top: pitch - 5 }}
          initial={false} animate={{ height: row.span ? (row.span - .5) * pitch + 5 : 0, opacity: active ? 0 : 1 }}
          transition={transition} />}
        {!!depth && <motion.i aria-hidden className="fk-tree-twig" style={{ left: depth * 18 - 8 }}
          initial={false} animate={{ opacity: active ? 0 : 1 }} transition={transition} />}
        <button type="button" aria-label={`${en ? "Move" : "移动"} ${item.label}`}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0 || active) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const box = root.current!.getBoundingClientRect();
            // An item can still be sliding into place when it is picked up again.
            const top = e.currentTarget.parentElement!.getBoundingClientRect().top;
            setDrag({ pointer: e.pointerId, start: e.clientY, startX: e.clientX, source: item, snapshot: base,
              top, anchor: (e.clientX - box.left) / box.width, shift: top - box.top - i * pitch, lastX: e.clientX,
              offset: 0, slot: -1, destination: null, opened: new Set() });
          }}
          onPointerMove={e => {
            if (held && active.pointer === e.pointerId)
              setDrag({ ...active, ...preview(e.clientX, e.clientY), lastX: e.clientX });
          }}
          onPointerUp={e => {
            if (!held || active.pointer !== e.pointerId) return;
            // Opening a group under a stationary pointer must not change the proposed drop.
            const stationary = active.opened.size && active.lastX === e.clientX && active.offset === e.clientY - active.start;
            const { destination } = stationary ? active : preview(e.clientX, e.clientY);
            setDrag(null);
            if (destination && (Math.abs(e.clientY - active.start) > 4 ||
              magnetic && Math.abs(e.clientX - active.startX) >= 24)) commit(row, destination);
          }}
          onPointerCancel={e => { if (active?.pointer === e.pointerId) setDrag(null); }}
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
        {collapse && item.children ? <button type="button" className="fk-branch-toggle"
          disabled={!!active} aria-expanded={!folded}
          aria-label={`${en ? folded ? "Expand" : "Collapse" : folded ? "展开" : "收起"} ${item.label}`}
          onClick={() => toggle(item.id)}>
          <motion.span aria-hidden initial={false} transition={transition}
            animate={{ rotate: folded ? -90 : 0 }}>▾</motion.span>
        </button> : <span aria-hidden>{item.children ? "▾" : "♪"}</span>}
        <span>{item.label}</span>
        {held && magnetic && destination
          ? <small className="fk-tree-drop" aria-hidden>→ {destination.parent?.label ?? rootLabel}</small>
          : collapse && item.children && <small aria-hidden>{item.children.length}</small>}
      </Branch>;
    })}
    </AnimatePresence>
  </motion.div>;
}
