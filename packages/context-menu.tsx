"use client";
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useFloating, type Point } from "./floating.js";
import { useFlow, useFlowSettings, type FlowSize } from "./provider.js";
import { MenuHighlight } from "./menu-highlight.js";

export type FlowMenuItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  group?: string;
  /** Scoped to the open menu, e.g. Control+Shift+K. */
  shortcut?: string;
  content?: ReactNode;
};
type MenuProps = {
  size?: FlowSize;
  label: string;
  items: readonly FlowMenuItem[];
  onSelect: (id: string) => void;
};

function Menu({ anchor, id, label, items, point, close, onSelect, size }: MenuProps & {
  anchor: RefObject<HTMLButtonElement | null>;
  id: string;
  point: Point | "bottom";
  close: (restore: boolean) => void;
}) {
  const panel = useFloating(anchor, point);
  const present = useIsPresent();
  const { transition, reduced } = useFlow("FlowContextMenu");
  const [active, set] = useState("");
  const highlighted = items.findIndex(item => item.id === active);
  const enabled = () => Array.from(panel.current!.querySelectorAll<HTMLButtonElement>("button:enabled"));
  useLayoutEffect(() => {
    if (!present) return;
    const buttons = enabled();
    if (!buttons.some(button => button === document.activeElement))
      buttons[0]?.focus({ preventScroll: true });
  }, [present, point, items]);
  useEffect(() => {
    if (!present) return;
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !anchor.current?.contains(target)) close(false);
    };
    const blur = () => close(false);
    const scroll = (e: Event) => {
      if (point !== "bottom" && !panel.current?.contains(e.target as Node)) close(false);
    };
    window.addEventListener("blur", blur);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("scroll", scroll, true);
    return () => {
      window.removeEventListener("blur", blur);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("scroll", scroll, true);
    };
  }, [present, point, close, panel, anchor]);
  const hidden = { opacity: 0, scale: reduced ? 1 : .94 };
  return <motion.div popover="manual" ref={panel} id={id} role="menu" aria-label={label}
    inert={!present} aria-hidden={!present} className="fk-popover fk-context" data-flow-size={size}
    initial={hidden} animate={{ opacity: 1, scale: 1 }} exit={hidden} transition={transition}
    onContextMenu={e => e.preventDefault()}
    onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget !== anchor.current) close(false);
    }}
    onKeyDown={e => {
      if (e.nativeEvent.isComposing) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close(true);
        return;
      }
      if (e.key === "Tab") { close(true); return; }
      const buttons = enabled();
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: buttons.length - 1 };
      if (!Object.hasOwn(next, e.key)) {
        const chord = [e.ctrlKey && "Control", e.altKey && "Alt", e.shiftKey && "Shift",
          e.metaKey && "Meta", e.key].filter(Boolean).join("+").toLowerCase();
        const action = items.find(item => !item.disabled && item.shortcut?.toLowerCase() === chord);
        if (!action || e.repeat) return;
        e.preventDefault();
        e.stopPropagation();
        close(true);
        onSelect(action.id);
        return;
      }
      e.preventDefault();
      buttons[(next[e.key as keyof typeof next] + buttons.length) % buttons.length]?.focus();
    }}>
    {highlighted >= 0 && <MenuHighlight index={highlighted} />}
    {items.map((item, i) => <Fragment key={item.id}>
      {item.group && item.group !== items[i - 1]?.group &&
        <small className="fk-option-group" aria-hidden>{item.group}</small>}
      <button type="button" role="menuitem" tabIndex={-1} aria-label={item.label} aria-keyshortcuts={item.shortcut}
      disabled={item.disabled} data-danger={item.danger}
      onPointerMove={e => {
        if (e.pointerType === "mouse" && document.activeElement !== e.currentTarget)
          e.currentTarget.focus({ preventScroll: true });
      }}
      onFocus={() => set(item.id)}
      onClick={() => {
        close(true);
        onSelect(item.id);
      }}>
      {item.icon && <span aria-hidden>{item.icon}</span>}{item.content ?? item.label}
      {item.shortcut && <kbd>{item.shortcut}</kbd>}
    </button></Fragment>)}
  </motion.div>;
}

/** A menu button also supporting secondary click and Shift+F10. */
export function FlowContextMenu({ children, ...props }: MenuProps & { children: ReactNode }) {
  const { size: inherited } = useFlowSettings();
  const size = props.size ?? inherited;
  const anchor = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [point, setPoint] = useState<Point | "bottom" | null>(null);
  const disabled = !props.items.some(item => !item.disabled);
  const open = !disabled && point !== null;
  useEffect(() => { if (disabled) setPoint(null); }, [disabled]);
  function close(restore: boolean) {
    setPoint(null);
    if (restore) anchor.current?.focus({ preventScroll: true });
  }
  return <>
    <button ref={anchor} className="fk-context-trigger" data-flow-size={size} type="button" aria-haspopup="menu"
      aria-expanded={open} aria-controls={open ? id : undefined} aria-label={props.label} disabled={disabled}
      onClick={() => setPoint(open ? null : "bottom")}
      onContextMenu={e => {
        e.preventDefault();
        setPoint(e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : "bottom");
      }}
      onKeyDown={e => {
        if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10") || e.key === "ArrowDown") {
          e.preventDefault();
          setPoint("bottom");
        }
      }}>{children}</button>
    <AnimatePresence>
      {open && <Menu {...props} size={size} id={id} anchor={anchor} point={point} close={close} />}
    </AnimatePresence>
  </>;
}
