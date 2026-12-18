"use client";
import { FlowScrollbar } from "./scrollbar.js";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useIsPresent, useMotionValue, usePresence, useTransform, type MotionValue } from "motion/react";
import { useFlow, useFlowSettings, useReducedMotion, type FlowSize } from "./provider.js";
import { sample, releaseSpeed, type Swipe } from "./swipe.js";

function ModalFrame({ label, dismiss, children }: {
  label: string;
  dismiss?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const backdrop = useRef(false);
  const present = useIsPresent();
  useLayoutEffect(() => {
    const el = ref.current!;
    const source = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      // Two dialogs may unmount together, before native focus restoration can run.
      queueMicrotask(() => {
        if (document.activeElement === document.body && source instanceof HTMLElement && source.isConnected)
          source.focus({ preventScroll: true });
      });
    };
  }, []);
  useLayoutEffect(() => {
    const el = ref.current!;
    // Reversing an inert exit reuses the open dialog, so showModal won't refocus it.
    if (!present || document.activeElement !== document.body) return;
    const target = lastFocus.current;
    if (target && el.contains(target)) target.focus({ preventScroll: true });
    if (document.activeElement === document.body) el.focus({ preventScroll: true });
  }, [present]);
  return (
    <dialog className="fk-modal" ref={ref} aria-label={label} inert={!present}
      onFocusCapture={e => {
        if (e.target.closest("dialog") === e.currentTarget) lastFocus.current = e.target;
      }}
      onCancel={e => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (present) dismiss?.();
      }}
      onPointerDown={e => { backdrop.current = e.target === e.currentTarget; }}
      onClick={e => {
        if (present && backdrop.current && e.target === e.currentTarget) dismiss?.();
        backdrop.current = false;
      }}>
      {children}
    </dialog>
  );
}

type DialogSize = "small" | "regular" | "large" | number;

function DialogSurface({ origin, children, size }: {
  size?: DialogSize;
  origin: { x: number; y: number; width: number; height: number } | null;
  children: ReactNode;
}) {
  const { transition, reduced, size: controlSize } = useFlow("FlowDialog");
  const [present, remove] = usePresence();
  // One spring keeps the reveal, translation and shade in phase on reversals.
  const progress = useMotionValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) {
      progress.jump(1);
      if (!present) remove();
      return;
    }
    const animation = animate(progress, present ? 1 : 0, {
      ...transition, onComplete: present ? undefined : remove,
    });
    return () => animation.stop();
  }, [present, remove, progress, transition, reduced]);
  const shade = useTransform(progress, [0, 1], [0, .4]);
  const x = useTransform(() => (1 - progress.get()) * (origin?.x ?? 0));
  const y = useTransform(() => (1 - progress.get()) * (origin?.y ?? 0));
  const scale = useTransform(() => origin || reduced ? 1 : .92 + progress.get() * .08);
  const clipPath = useTransform(progress, [0, 1], [
    `inset(calc(50% - ${(origin?.height ?? 0) / 2}px) calc(50% - ${(origin?.width ?? 0) / 2}px) round 12px)`,
    "inset(calc(0% - 0px) calc(0% - 0px) round 22px)",
  ]);
  const width = typeof size === "string" ? { small: 320, regular: 420, large: 680 }[size] : size;
  return <>
    {!reduced && <motion.div className="fk-shade" aria-hidden style={{ opacity: shade }} />}
    <motion.section className="fk-dialog" data-flow-size={controlSize}
      style={{ width, opacity: progress, x, y, scale, clipPath: origin ? clipPath : "none" }}>
      {children}
    </motion.section>
  </>;
}

export function FlowDialog({ trigger, label, title, size, triggerSize, open, onChange, children, footer, dismissible = true, fromTrigger = true }: {
  triggerSize?: FlowSize;
  title?: ReactNode;
  size?: DialogSize;
  trigger?: ReactNode;
  fromTrigger?: boolean;
  footer?: ReactNode;
  dismissible?: boolean;
  label: string;
  open: boolean;
  onChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const reduced = useReducedMotion();
  const { locale, size: globalSize } = useFlowSettings();
  const en = locale === "en-US";
  const anchored = fromTrigger && !reduced && trigger != null;
  function measure() {
    const box = button.current!.getBoundingClientRect();
    setOrigin({
      width: box.width, height: box.height,
      x: box.left + box.width / 2 - window.innerWidth / 2,
      y: box.top + box.height / 2 - window.innerHeight / 2,
    });
  }
  useLayoutEffect(() => {
    if (!open || !anchored) return;
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open, anchored]);
  return <>
    {trigger != null && <button ref={button} type="button" className="fk-dialog-trigger" data-flow-size={triggerSize ?? globalSize} aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => {
        if (anchored) measure();
        onChange(true);
      }}>
      {trigger}
    </button>}
    <AnimatePresence>
      {open && (
        <ModalFrame key="dialog" label={label} dismiss={dismissible ? () => onChange(false) : undefined}>
          <DialogSurface size={size} origin={anchored && origin.width > 0 ? origin : null}>
            <strong>{title ?? label}</strong>
            {dismissible && <button type="button" className="fk-close" aria-label={en ? "Close" : "关闭"}
              onClick={() => onChange(false)}>×</button>}
            {footer == null ? children : <>
              <FlowScrollbar><div className="fk-dialog-body">{children}</div></FlowScrollbar>
              <div className="fk-modal-actions">{footer}</div>
            </>}
          </DialogSurface>
        </ModalFrame>
      )}
    </AnimatePresence>
  </>;
}

type Snap = 0 | 1 | 2;
type SheetProps = {
  size?: FlowSize;
  label: string;
  footer?: ReactNode;
  dismissible?: boolean;
  maxHeight?: number;
  depth?: boolean;
  background?: ReactNode;
  children: ReactNode;
};
type DefaultStops = { snap: Snap; onChange: (snap: Snap) => void; halfRatio?: number; snapPoints?: never };
type CustomStops = { snap: number; onChange: (snap: number) => void; snapPoints: readonly number[]; halfRatio?: never };

function sheetLimit(limit = 620) {
  return Math.min(Math.max(240, limit), window.innerHeight * .86);
}

export function BottomSheet(props: SheetProps & DefaultStops): ReactNode;
export function BottomSheet(props: SheetProps & CustomStops): ReactNode;
export function BottomSheet({ background, ...props }: SheetProps & (DefaultStops | CustomStops)) {
  const points = props.snapPoints;
  if (points && (points.length < 2 || points[points.length - 1] !== 1 ||
      points.some((p, i) => !Number.isFinite(p) || p <= (points[i - 1] ?? 0)) ||
      !Number.isInteger(props.snap) || props.snap < 0 || props.snap > points.length))
    throw new RangeError("Expected increasing snapPoints in (0, 1] ending at 1 and a valid snap index.");
  function change(next: number) {
    if (props.snapPoints) props.onChange(next);
    else if (next === 0 || next === 1 || next === 2) props.onChange(next);
  }
  const { reduced } = useFlow();
  const height = useMotionValue(0);
  const progress = useTransform(height, h => h > 0 ? Math.min(1, h / sheetLimit(props.maxHeight)) : 0);
  const scale = useTransform(progress, [0, 1], [1, .94]);
  const y = useTransform(progress, [0, 1], [0, -14]);
  return <>
    {background != null && <motion.div className="fk-sheet-background"
      style={props.depth && !reduced ? { scale, y } : { scale: 1, y: 0 }}>
      {background}
    </motion.div>}
    <AnimatePresence>
      {props.snap !== 0 && <SheetPanel key="sheet" {...props} onChange={change} height={height} progress={progress} />}
    </AnimatePresence>
  </>;
}

function SheetPanel({ label, snap, onChange, children, footer, dismissible = true, depth, height, progress, size,
  maxHeight: limit = 620, halfRatio = .5, snapPoints }: SheetProps & {
    height: MotionValue<number>; progress: MotionValue<number>; snap: number; onChange: (snap: number) => void;
    halfRatio?: number; snapPoints?: readonly number[];
  }) {
  const { transition, reduced, en, size: inherited } = useFlow("BottomSheet");
  const present = useIsPresent();
  const grab = useRef<Swipe & { id: number; height: number } | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const request = useRef(onChange);
  useLayoutEffect(() => { request.current = onChange; }, [onChange]);
  const tactile = !reduced;
  const spatial = depth && tactile;
  const radius = useTransform(progress, [0, .5, 1], [34, 26, 14]);
  const ratio = Math.max(.25, Math.min(.8, halfRatio));
  const maxHeight = () => sheetLimit(limit);
  const count = snapPoints?.length ?? 2;
  const stops = snapPoints?.join(",");
  const stop = (index: number, max: number) => {
    if (!index) return 0;
    if (snapPoints) return max * snapPoints[index - 1];
    return index === 2 ? max : Math.min(max, Math.max(footer == null ? 120 : 198, max * ratio));
  };
  const tapTarget = snap === count ? count - 1 : snap + 1;
  const shade = useTransform(progress, p => .48 * Math.sqrt(p));
  const settle = () => {
    const max = maxHeight();
    return animate(height, stop(snap, max), transition);
  };
  useEffect(() => {
    if (!present) {
      if (spatial) animate(height, 0, transition);
      return;
    }
    function reset() {
      grab.current = null;
      settle();
    }
    reset();
    window.addEventListener("resize", reset);
    window.addEventListener("blur", reset);
    return () => {
      height.stop();
      grab.current = null;
      window.removeEventListener("resize", reset);
      window.removeEventListener("blur", reset);
    };
  }, [snap, stops, transition, limit, ratio, present, footer == null, spatial]);
  useEffect(() => () => height.jump(0), [height]);

  // A downward touch starting at the top may fold one level, never dismiss.
  // Leave native scrolling, text inputs and multi-touch gestures alone.
  useEffect(() => {
    if (!depth || !present || snap <= 1) return;
    const list = body.current!;
    let start: Touch | null = null;
    let pulling = false;
    let origin = 0;
    let travel = 0;
    function cancel() {
      start = null;
      if (pulling) settle();
      pulling = false;
    }
    function begin(e: TouchEvent) {
      cancel();
      if (e.touches.length !== 1 || list.scrollTop > 0 || grab.current ||
        (e.target instanceof Element && e.target.closest("input,textarea,select,button,a,[contenteditable]"))) return;
      start = e.touches[0];
    }
    function move(e: TouchEvent) {
      if (!start) return;
      const point = e.touches[0];
      const dy = point.clientY - start.clientY;
      if (!pulling) {
        if (dy <= 0 || Math.abs(point.clientX - start.clientX) > dy || list.scrollTop > 0 || !e.cancelable)
          return cancel();
        pulling = true;
        origin = height.get();
        height.jump(origin);
      }
      if (e.cancelable) e.preventDefault();
      const floor = stop(snap - 1, maxHeight());
      travel = Math.max(0, dy);
      const raw = origin - travel;
      // Ease into the half stop without changing the fold threshold or crossing it.
      const band = tactile ? Math.min(64, (origin - floor) * .35) : 0;
      const over = floor + band - raw;
      height.set(band > 0 && over > 0 ? floor + band / (1 + over / band) : Math.max(floor, raw));
    }
    function finish() {
      const max = maxHeight();
      const floor = stop(snap - 1, max);
      const fold = pulling && Math.min(travel, origin - floor) > Math.min(72, (stop(snap, max) - floor) * .4);
      cancel();
      if (fold) request.current(snap - 1);
    }
    list.addEventListener("touchstart", begin, { passive: true });
    list.addEventListener("touchmove", move, { passive: false });
    list.addEventListener("touchend", finish);
    list.addEventListener("touchcancel", cancel);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    return () => {
      list.removeEventListener("touchstart", begin);
      list.removeEventListener("touchmove", move);
      list.removeEventListener("touchend", finish);
      list.removeEventListener("touchcancel", cancel);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
    };
  }, [depth, present, snap, stops, transition, ratio, limit, footer == null]);
  return (
    <ModalFrame label={label} dismiss={dismissible ? () => onChange(0) : undefined}>
      {tactile && <motion.div className="fk-shade" aria-hidden
        style={{ opacity: shade }} exit={{ opacity: 0 }} transition={transition} />}
      <motion.section className="fk-sheet" data-flow-size={size ?? inherited} style={{ height,
        borderTopLeftRadius: spatial ? radius : 24, borderTopRightRadius: spatial ? radius : 24 }}
        exit={spatial ? { opacity: 0 } : { y: "100%" }} transition={transition}>
        <div className="fk-sheet-title">
          <motion.button type="button" className="fk-handle" aria-label={en ? snap < count ? "Expand sheet" : "Collapse sheet" :
            snap < count ? "展开抽屉" : snapPoints ? "收起一档" : "收起一半"}
            whileTap={spatial ? "held" : undefined}
            aria-expanded={snap === count}
            onKeyDown={e => {
              if (e.key === "Escape" && grab.current) {
                e.preventDefault();
                e.stopPropagation();
                grab.current = null;
                settle();
              }
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              grab.current = null;
              settle();
              const next = e.key === "ArrowUp" ? Math.min(count, snap + 1) : Math.max(1, snap - 1);
              if (next !== snap) onChange(next);
            }}
            onClick={(e) => { if (e.detail === 0) onChange(tapTarget); }}
            onPointerDown={(e) => {
              // Keyboard press feedback can synthesize a pointer without a capture target.
              if (!e.pointerType || !e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              height.jump(height.get());
              grab.current = {
                id: e.pointerId, start: e.clientY, height: height.get(),
                lastY: e.clientY, time: e.timeStamp, velocity: 0, moved: false,
              };
            }}
            onPointerMove={(e) => {
              const g = grab.current;
              if (g?.id !== e.pointerId) return;
              sample(g, e.clientY, e.timeStamp);
              const raw = g.height + g.start - e.clientY;
              const max = maxHeight();
              // A caught spring may already be stretched. Resist only new travel.
              const edge = Math.max(max, g.height);
              const extra = Math.max(0, raw - edge);
              const room = Math.max(0, max + 36 - edge);
              const stretch = tactile && room ? extra / (2 + extra / room) : 0;
              height.set(Math.max(54, Math.min(edge, raw) + stretch));
            }}
            onLostPointerCapture={(e) => {
              if (grab.current?.id !== e.pointerId) return;
              grab.current = null;
              settle();
            }}
            onPointerUp={(e) => {
              const g = grab.current;
              if (g?.id !== e.pointerId) return;
              grab.current = null;
              const max = maxHeight();
              const velocity = reduced ? 0 : -releaseSpeed(g, e.clientY, e.timeStamp);
              const travel = velocity * .15;
              const projected = height.get() + Math.max(-max / 2, Math.min(max / 2, travel));
              const tap = !g.moved && Math.abs(g.start - e.clientY) < 4;
              let next = tap ? tapTarget : dismissible ? 0 : 1;
              while (!tap && next < count && projected >= (stop(next, max) + stop(next + 1, max)) / 2) next++;
              // Fall back to the controlled snap if a host declines a change.
              settle();
              if (next !== snap) onChange(next);
            }}
          ><motion.span variants={{ held: { scaleX: 1.42, scaleY: 1.18, opacity: .58 } }} transition={transition} /></motion.button>
          <strong>{label}</strong>
          {dismissible && <button type="button" className="fk-close" aria-label={en ? "Close" : "关闭"} onClick={() => onChange(0)}>×</button>}
        </div>
        <FlowScrollbar><div className="fk-sheet-body" ref={body}>{children}</div></FlowScrollbar>
        {footer != null && <div className="fk-modal-actions">{footer}</div>}
      </motion.section>
    </ModalFrame>
  );
}
