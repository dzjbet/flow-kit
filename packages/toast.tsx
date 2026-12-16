"use client";
import { AnimatePresence, motion } from "motion/react";
import { useFlow } from "./provider.js";

export function ToastStack({ items, onDismiss }: {
  items: readonly { id: string; message: string }[];
  onDismiss: (id: string) => void;
}) {
  const { transition, reduced } = useFlow();
  return (
    <div className="fk-toasts" aria-live="polite" aria-relevant="additions">
      <AnimatePresence mode="popLayout">
        {items.map(({ id, message }) => (
          <motion.div key={id} layout={reduced ? false : "position"}
            className="fk-toast" transition={transition}
            initial={{ opacity: 0, y: reduced ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: reduced ? 1 : .96 }}>
            <motion.div className="fk-toast-face" drag="x" dragSnapToOrigin
              dragMomentum={false} dragTransition={"stiffness" in transition
                ? { bounceStiffness: transition.stiffness, bounceDamping: transition.damping }
                : { restDelta: 10000, restSpeed: 10000 }}
              onDragEnd={(event, { offset, velocity }) => {
                if (event.type === "pointercancel") return;
                if (Math.abs(offset.x) > 72 ||
                    (Math.abs(offset.x) > 20 && Math.abs(velocity.x) > 650))
                  onDismiss(id);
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
