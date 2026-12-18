"use client";
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useFloating, type Placement } from "./floating.js";
import { useFlow, useFlowSettings, type FlowSize } from "./provider.js";

type PanelProps = {
  label: string;
  placement?: Placement;
  onChange: (open: boolean) => void;
  children: ReactNode;
};

function Panel({ anchor, id, label, placement = "bottom", onChange, children }: PanelProps & {
  anchor: RefObject<HTMLElement | null>;
  id: string;
}) {
  const panel = useFloating(anchor, placement);
  const present = useIsPresent();
  const { transition, reduced } = useFlow("FlowContextMenu");
  useLayoutEffect(() => {
    if (!present) return;
    const node = panel.current!;
    node.focus({ preventScroll: true });
    return () => {
      if (node.contains(document.activeElement)) anchor.current?.focus({ preventScroll: true });
    };
  }, [present, panel, anchor]);
  useEffect(() => {
    if (!present) return;
    function outside(e: Event) {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !anchor.current?.contains(target)) onChange(false);
    }
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
    };
  }, [present, panel, anchor, onChange]);
  const hidden = { opacity: 0, scale: reduced ? 1 : .94 };
  return <motion.div ref={panel} id={id} className="fk-popover fk-panel" popover="manual"
    role="dialog" aria-label={label} tabIndex={-1} inert={!present} aria-hidden={!present}
    initial={hidden} animate={{ opacity: 1, scale: 1 }} exit={hidden} transition={transition}
    onKeyDown={e => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      e.stopPropagation();
      onChange(false);
    }}>
    {children}
  </motion.div>;
}

export function FlowPopover({ trigger, triggerSize, anchor: external, open, ...props }: PanelProps & { open: boolean } &
  ({ trigger: ReactNode; triggerSize?: FlowSize; anchor?: never } | { trigger?: never; triggerSize?: never; anchor: RefObject<HTMLElement | null> })) {
  const { size } = useFlowSettings();
  const button = useRef<HTMLButtonElement>(null);
  const anchor = external ?? button;
  const id = useId();
  return <>
    {!external && <button type="button" ref={button} className="fk-dialog-trigger" data-flow-size={triggerSize ?? size} aria-haspopup="dialog"
      aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => props.onChange(!open)}
      onKeyDown={e => {
        if (open && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); props.onChange(false); }
      }}>{trigger}</button>}
    <AnimatePresence>
      {open && <Panel key="panel" {...props} anchor={anchor} id={id} />}
    </AnimatePresence>
  </>;
}
