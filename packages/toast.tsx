"use client";
import { useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useFlow } from "./provider.js";

export function ToastStack({ items, onDismiss, refined = false }: {
  items: readonly { id: string; message: string }[];
  onDismiss: (id: string) => void;
  refined?: boolean;
}) {
  const { transition, reduced } = useFlow();
  const tactile = refined && !reduced;
  const lift = useMotionValue(0);
  const [active, setActive] = useState<string | null>(null);
  const dragging = items.findIndex(item => item.id === active);
  const [exit, setExit] = useState<{ id: string; direction: number } | null>(null);
  return (
    <div className="fk-toasts" aria-live="polite" aria-relevant="additions">
      <AnimatePresence mode="popLayout" custom={exit}>
        {items.map(({ id, message }, index) => (
          <motion.div key={id} layout={reduced ? false : "position"}
            className="fk-toast" transition={transition}
            initial={{ opacity: 0, y: reduced ? 0 : 18, scale: tactile ? .94 : 1 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            variants={{ dismiss: (swipe: typeof exit) => ({
              opacity: 0, scale: reduced ? 1 : .96,
              x: tactile && swipe?.id === id ? swipe.direction * 310 : 0,
            }) }}
            exit="dismiss">
            <motion.div className="fk-toast-face" drag="x" dragSnapToOrigin
              style={{ y: tactile && dragging >= 0 && index > dragging ? lift : 0 }}
              onDragStart={() => {
                if (!tactile) return;
                lift.jump(0);
                setActive(id);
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
                  if (tactile) setExit({ id, direction: Math.sign(offset.x) });
                  onDismiss(id);
                }
              }}>
              <span>{message}</span>
              <button type="button" aria-label={`关闭 ${message}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onDismiss(id)}>×</button>
            </motion.div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
