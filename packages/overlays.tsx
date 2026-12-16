"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useIsPresent, useMotionValue, useTransform } from "motion/react";
import { useFlow } from "./provider.js";
import { sample, releaseSpeed, type Swipe } from "./swipe.js";

function ModalFrame({ label, dismiss, children }: {
  label: string;
  dismiss?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const backdrop = useRef(false);
  const present = useIsPresent();
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog className="fk-modal" ref={ref} aria-label={label} inert={!present}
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

export function FlowDialog({ trigger, label, open, onChange, children, footer, dismissible = true }: {
  trigger?: ReactNode;
  footer?: ReactNode;
  dismissible?: boolean;
  label: string;
  open: boolean;
  onChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const { transition, reduced } = useFlow("FlowDialog");
  const [origin, setOrigin] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const morph = !reduced && origin.width > 0;
  const closed = reduced ? { opacity: 0 } : {
    x: origin.x, y: origin.y, opacity: 0, scale: morph ? 1 : .25,
    ...(morph && {
      clipPath: `inset(calc(50% - ${origin.height / 2}px) calc(50% - ${origin.width / 2}px) round 12px)`,
    }),
  };
  return <>
    {trigger != null && <button type="button" className="fk-dialog-trigger" aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        setOrigin({
          width: box.width, height: box.height,
          x: box.left + box.width / 2 - window.innerWidth / 2,
          y: box.top + box.height / 2 - window.innerHeight / 2,
        });
        onChange(true);
      }}>
      {trigger}
    </button>}
    <AnimatePresence>
      {open && (
        <ModalFrame key="dialog" label={label} dismiss={dismissible ? () => onChange(false) : undefined}>
          {morph && (
            <motion.div className="fk-shade" aria-hidden initial={{ opacity: 0 }}
              animate={{ opacity: .4 }} exit={{ opacity: 0 }} transition={transition} />
          )}
          <motion.section className="fk-dialog" initial={closed} exit={closed}
            animate={{
              x: 0, y: 0, scale: 1, opacity: 1,
              ...(morph && { clipPath: "inset(calc(0% - 0px) calc(0% - 0px) round 22px)" }),
            }} transition={transition}>
            <strong>{label}</strong>
            {dismissible && <button type="button" className="fk-close" aria-label="关闭"
              onClick={() => onChange(false)}>×</button>}
            {footer == null ? children : <>
              <div className="fk-dialog-body">{children}</div>
              <div className="fk-modal-actions">{footer}</div>
            </>}
          </motion.section>
        </ModalFrame>
      )}
    </AnimatePresence>
  </>;
}

type Snap = 0 | 1 | 2;
type SheetProps = {
  label: string;
  snap: Snap;
  onChange: (snap: Snap) => void;
  children: ReactNode;
};

export function BottomSheet(props: SheetProps) {
  return <AnimatePresence>
    {props.snap !== 0 && <SheetPanel key="sheet" {...props} />}
  </AnimatePresence>;
}

function SheetPanel({ label, snap, onChange, children }: SheetProps) {
  const { transition, reduced } = useFlow("BottomSheet");
  const height = useMotionValue(0);
  const grab = useRef<Swipe & { id: number; height: number } | null>(null);
  const tactile = !reduced;
  const maxHeight = () => Math.min(620, window.innerHeight * .86);
  const shade = useTransform(height, (h) =>
    h > 0 ? Math.min(.48, .48 * Math.sqrt(h / maxHeight())) : 0);
  const settle = () => animate(height, maxHeight() * snap / 2, transition);
  useEffect(() => {
    function reset() {
      grab.current = null;
      settle();
    }
    reset();
    window.addEventListener("resize", reset);
    window.addEventListener("blur", reset);
    return () => {
      height.stop();
      window.removeEventListener("resize", reset);
      window.removeEventListener("blur", reset);
    };
  }, [snap, transition]);
  return (
    <ModalFrame label={label} dismiss={() => onChange(0)}>
      {tactile && <motion.div className="fk-shade" aria-hidden
        style={{ opacity: shade }} exit={{ opacity: 0 }} transition={transition} />}
      <motion.section className="fk-sheet" style={{ height }}
        exit={{ y: "100%" }} transition={transition}>
        <div className="fk-sheet-title">
          <button type="button" className="fk-handle" aria-label={snap === 1 ? "展开抽屉" : "收起一半"}
            onClick={(e) => { if (e.detail === 0) onChange(snap === 1 ? 2 : 1); }}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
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
              if (tactile) sample(g, e.clientY, e.timeStamp);
              const raw = g.height + g.start - e.clientY;
              const max = maxHeight();
              const extra = Math.max(0, raw - max);
              const stretch = tactile ? extra / (2 + extra / 36) : 0;
              height.set(Math.max(54, Math.min(max, raw) + stretch));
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
              const fraction = (height.get() + Math.max(-max / 2, Math.min(max / 2, travel))) / max;
              const tap = !g.moved && Math.abs(g.start - e.clientY) < 4;
              const next = tap ? (snap === 1 ? 2 : 1)
                : fraction < .25 ? 0 : fraction < .75 ? 1 : 2;
              if (next === snap) settle();
              else onChange(next);
            }}
          ><span /></button>
          <strong>{label}</strong>
          <button type="button" className="fk-close" aria-label="关闭" onClick={() => onChange(0)}>×</button>
        </div>
        <div className="fk-sheet-body">{children}</div>
      </motion.section>
    </ModalFrame>
  );
}
