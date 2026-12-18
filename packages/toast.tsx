"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useIsPresent, useMotionValue } from "motion/react";
import { useFlow, type FlowSize } from "./provider.js";

export type FlowToast = {
  id: string;
  message: string;
  tone?: "info" | "success" | "error";
  duration?: number;
  action?: { label: string; onClick: () => void };
};

function ToastContent({ item, dismiss, inspecting }: { item: FlowToast; dismiss: () => void; inspecting: boolean }) {
  const { reduced, en } = useFlow();
  const present = useIsPresent();
  const { duration = 0, action, message } = item;
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const remaining = useRef(duration);
  const progress = useMotionValue(1);
  const latest = useRef(dismiss);
  useLayoutEffect(() => { latest.current = dismiss; });
  useEffect(() => {
    remaining.current = duration;
    progress.jump(1);
    if (duration <= 0) return;
    const visibility = () => setHidden(document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [duration, progress]);
  const paused = inspecting || hover || focus || hidden || !present;
  useEffect(() => {
    if (duration <= 0 || paused) return;
    const start = performance.now();
    const ms = remaining.current;
    if (!reduced) {
      progress.jump(ms / duration);
      animate(progress, 0, { duration: ms / 1000, ease: "linear" });
    }
    const timer = setTimeout(() => latest.current(), ms);
    return () => {
      clearTimeout(timer);
      progress.stop();
      remaining.current = Math.max(0, ms - (performance.now() - start));
    };
  }, [duration, paused, reduced, progress]);
  return <div className="fk-toast-content" inert={!present} aria-hidden={!present}
    onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
    onPointerCancel={() => setHover(false)}
    onFocus={() => setFocus(true)} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
    }}>
    <span>{message}</span>
    {action && <button type="button" className="fk-toast-action"
      onPointerDown={e => e.stopPropagation()} onClick={action.onClick}>{action.label}</button>}
    <button type="button" aria-label={`${en ? "Dismiss" : "关闭"} ${message}`}
      onPointerDown={e => e.stopPropagation()} onClick={dismiss}>×</button>
    {duration > 0 && !reduced && <motion.i aria-hidden style={{ scaleX: progress }} />}
  </div>;
}

export function ToastStack({ items, onDismiss, depth = false, compact = false, size }: {
  size?: FlowSize;
  items: readonly FlowToast[];
  onDismiss: (id: string) => void;
  depth?: boolean;
  compact?: boolean;
}) {
  const { transition, reduced, en, size: inherited } = useFlow("ToastStack");
  const controlSize = size ?? inherited;
  const tactile = !reduced;
  const collapsible = compact && items.length > 1;
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, expand] = useState(false);
  const close = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function show() {
    clearTimeout(close.current);
    expand(true);
  }
  function leave(node: HTMLElement) {
    clearTimeout(close.current);
    close.current = setTimeout(() => {
      if (!node.matches(":focus-within")) expand(false);
    }, 220);
  }
  useEffect(() => {
    if (!collapsible) expand(false);
    return () => clearTimeout(close.current);
  }, [collapsible]);
  const folded = collapsible && !expanded;
  const layered = (depth || folded) && tactile;
  const lift = useMotionValue(0);
  const [active, setActive] = useState<string | null>(null);
  const dragging = items.findIndex(item => item.id === active);
  const [exit, setExit] = useState<{ id: string; direction: number } | null>(null);
  return <>
    {collapsible && <button ref={toggle} type="button" className="fk-toast-toggle" data-flow-size={controlSize} aria-expanded={expanded}
      onBlur={e => leave(e.currentTarget)}
      onClick={() => { clearTimeout(close.current); expand(!expanded); }}>
      {en ? expanded ? "Collapse notifications" : `Expand ${items.length} notifications` :
        expanded ? "收起通知" : `展开 ${items.length} 条通知`}
    </button>}
    <div className="fk-toasts" data-flow-size={controlSize} aria-live="polite" aria-relevant="additions" data-folded={folded}
      onPointerEnter={e => { if (collapsible && e.pointerType === "mouse") show(); }}
      onPointerLeave={e => { if (collapsible && e.pointerType === "mouse") leave(e.currentTarget); }}
      onFocus={collapsible ? show : undefined}
      onKeyDown={e => {
        if (e.key !== "Escape" || !collapsible || !expanded) return;
        e.preventDefault();
        e.stopPropagation();
        toggle.current?.focus();
        expand(false);
      }}
      onBlur={e => { if (collapsible && !e.currentTarget.matches(":hover")) leave(e.currentTarget); }}>
      <AnimatePresence mode="popLayout" custom={exit}>
        {items.map((item, index) => (
          <motion.div key={item.id} layout={reduced ? false : "position"}
            className="fk-toast" transition={transition}
            inert={folded && index < items.length - 1}
            style={{ zIndex: index + 1, marginTop: folded ? Math.max(0, index - items.length + 3) * 9 : 0 }}
            initial={{ opacity: 0, y: reduced ? 0 : 18, scale: tactile ? .94 : 1 }}
            animate={{ opacity: 1, y: 0, scale: layered ? 1 - Math.min(2, items.length - index - 1) * .032 : 1 }}
            variants={{ dismiss: (swipe: typeof exit) => ({
              opacity: 0, scale: reduced ? 1 : .96,
              x: tactile && swipe?.id === item.id ? swipe.direction * 310 : 0,
            }) }}
            exit="dismiss">
            <motion.div className="fk-toast-face" data-tone={item.tone} drag="x" dragSnapToOrigin
              initial={false} transition={transition}
              animate={{ boxShadow: !layered ? "0 6px 22px #18153012" : index === items.length - 1
                ? "0 9px 24px #18153020" : "0 3px 10px #1815300e" }}
              whileDrag={layered ? { scale: 1.035, boxShadow: "0 12px 28px #18153026" } : undefined}
              style={{ y: tactile && dragging >= 0 && index > dragging ? lift : 0 }}
              onDragStart={() => {
                if (!tactile) return;
                lift.jump(0);
                setActive(item.id);
              }}
              onDrag={(_, { offset }) => {
                if (tactile) lift.set(-Math.min(24, Math.abs(offset.x) * .25));
              }}
              dragMomentum={false} dragTransition={"stiffness" in transition
                ? { bounceStiffness: transition.stiffness, bounceDamping: transition.damping }
                : { restDelta: 10000, restSpeed: 10000 }}
              onDragEnd={(event, { offset, velocity }) => {
                if (tactile) animate(lift, 0, transition);
                if (event.type === "pointercancel") return;
                if (Math.abs(offset.x) > 72 ||
                    (Math.abs(offset.x) > 20 && Math.abs(velocity.x) > 650)) {
                  if (tactile) setExit({ id: item.id, direction: Math.sign(offset.x) });
                  onDismiss(item.id);
                }
              }}>
              <ToastContent item={item} inspecting={collapsible && expanded} dismiss={() => onDismiss(item.id)} />
            </motion.div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  </>;
}
