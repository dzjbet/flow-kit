"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useFlow } from "./provider.js";

function ModalFrame({ label, dismiss, children }: {
  label: string;
  dismiss: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog className="fk-modal" ref={ref} aria-label={label}
      onCancel={(e) => { e.preventDefault(); dismiss(); }}
      onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}>
      {children}
    </dialog>
  );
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
  const { transition, reduced } = useFlow();
  const height = useMotionValue(0);
  const grab = useRef<{ id: number; start: number; height: number } | null>(null);
  const maxHeight = () => Math.min(620, window.innerHeight * .86);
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
      <motion.section className="fk-sheet" style={{ height }}
        exit={{ y: "100%" }} transition={transition}>
        <div className="fk-sheet-title">
          <button type="button" className="fk-handle" aria-label={snap === 1 ? "展开抽屉" : "收起一半"}
            onClick={(e) => { if (e.detail === 0) onChange(snap === 1 ? 2 : 1); }}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              height.stop();
              grab.current = { id: e.pointerId, start: e.clientY, height: height.get() };
            }}
            onPointerMove={(e) => {
              const g = grab.current;
              if (g?.id !== e.pointerId) return;
              height.set(Math.max(54, Math.min(maxHeight(), g.height + g.start - e.clientY)));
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
              const velocity = reduced ? 0 : height.getVelocity();
              const fraction = (height.get() + velocity * .15) / maxHeight();
              const next = Math.abs(g.start - e.clientY) < 4 ? (snap === 1 ? 2 : 1)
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
