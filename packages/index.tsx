"use client";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type CSSProperties,
  type ComponentPropsWithRef,
} from "react";
import { animate, motion, useMotionValue, useSpring } from "motion/react";
import { moveItem } from "./motion.js";
import { useFlow, type FlowSize } from "./provider.js";
import { FlowIndicator, type IndicatorStyle } from "./indicator.js";
import { FlowScrollbar } from "./scrollbar.js";
export { FlowScrollbar };
export { FlowIndicator, type IndicatorStyle };
export { FlowProvider, useReducedMotion, useFlowSettings, type FlowDefaults, type FlowLocale, type FlowSize } from "./provider.js";
export { defaultAppearance, sizes, useFlowAppearance, type FlowAppearanceValue } from "./provider.js";
export { FlowAppearance, FlowThemeToggle, FlowThemePicker, FlowMaterialPicker, FlowMotionPicker, FlowSizePicker } from "./appearance.js";
export { WheelPicker } from "./wheel.js";
export { FlowSlider } from "./slider.js";
export { FlowNumberField, FlowRangeSlider } from "./numbers.js";
export { FlowNumber, useFlowNumber, type FlowNumberOptions } from "./number-display.js";
export { FlowTabs, type FlowTab } from "./tabs.js";
export { FlowCommand, type CommandItem } from "./command.js";
export { FlowPopover } from "./popover.js";
export { FlowCalendar, FlowColorPicker, FlowDatePicker, FlowDateRangePicker, FlowTimePicker, FlowTimeWheel, type FlowTimeProps } from "./pickers.js";
export { FlowSwitch } from "./switch.js";
export { FlowCheckbox } from "./checkbox.js";
export { FlowTransfer } from "./transfer.js";
export { FlowSteps } from "./steps.js";
export { FlowRate } from "./rate.js";
export { FlowImagePreview } from "./image.js";
export { BottomSheet, FlowDialog } from "./overlays.js";
export { FlowTooltip, FlowTooltipGroup } from "./tooltip.js";
export { FlowContextMenu, type FlowMenuItem } from "./context-menu.js";
export { ToastStack, type FlowToast } from "./toast.js";
export { FlowSelect } from "./select.js";
export { FlowCascader, FlowTreeSelect, type FlowBranch } from "./branches.js";
export { FlowInput } from "./input.js";
export { FlowUpload } from "./upload.js";
export { FlowAutoComplete } from "./autocomplete.js";
export { FlowSearch } from "./search.js";
export { FlowFilters, type FlowOption } from "./filters.js";
export { FlowMultiSelect } from "./multi-select.js";
export { FlowTable, type FlowColumn, type FlowSort } from "./table.js";
export { FlowPagination, type Pagination } from "./pagination.js";
export { FlowCard } from "./card.js";
export { SortableTree, type TreeItem } from "./tree.js";
export { FloatingPanel } from "./panel.js";
export { SplitPane } from "./split.js";
export { SwipeActions } from "./actions.js";
export { FlowPages } from "./pages.js";
export { FlowSidebar, type SidebarMode } from "./sidebar.js";
export { FlowIconMorph } from "./icon.js";
export { FlowSkeleton } from "./skeleton.js";
export { FlowDashboard, type Widget } from "./dashboard.js";
export { FlowGallery } from "./gallery.js";
export { FlowIsland } from "./island.js";
export { FlowDock } from "./dock.js";
export { FlowVirtualList } from "./virtual.js";
export { FlowTimeline } from "./timeline.js";
export { FlowKanban, type FlowLane } from "./kanban.js";
export * from "./motion.js";
export * from "./theme.js";
export { changeTheme, type ThemeEffect } from "./reveal.js";

export function FlowSelector({
  size,
  items,
  value,
  onChange,
  vertical = false,
  indicator,
  label,
}: {
  items: readonly ReactNode[];
  size?: FlowSize;
  value: number;
  onChange: (index: number) => void;
  vertical?: boolean;
  indicator?: IndicatorStyle;
  label: string;
}) {
  const { transition, size: inherited } = useFlow("FlowSelector");
  return (
    <div
      className={`fk-selector${vertical ? " fk-vertical" : ""}`}
      data-flow-size={size ?? inherited}
      role="group"
      aria-label={label}
      style={{ "--fk-size": `${100 / items.length}%` } as CSSProperties}
    >
      {indicator || vertical ? <FlowIndicator value={value} vertical={vertical} variant={indicator ?? "slide"} /> : <motion.div
        className="fk-selection" initial={false} transition={transition}
        animate={{ x: `${vertical ? 0 : value * 100}%`, y: `${vertical ? value * 100 : 0}%` }}
      />}
      {items.map((item, i) => (
        <button
          type="button"
          key={i}
          aria-pressed={i === value}
          onClick={() => onChange(i)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export function FlowDisclosure({
  size,
  title,
  children,
  open,
  onChange,
  spatial = false,
}: {
  title: ReactNode;
  size?: FlowSize;
  children: ReactNode;
  open: boolean;
  onChange: (open: boolean) => void;
  spatial?: boolean;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const { transition, reduced, size: inherited } = useFlow("FlowDisclosure");
  const depth = spatial && !reduced;
  return (
    <section className="fk-disclosure" onKeyDown={e => {
      if (open && e.key === "Escape" && !e.defaultPrevented) {
        e.stopPropagation();
        trigger.current?.focus({ preventScroll: true });
        onChange(false);
      }
    }}>
      <motion.button
        data-flow-size={size ?? inherited}
        ref={trigger}
        whileTap={depth ? { scale: .982, y: 1.5 } : undefined}
        transition={transition}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => onChange(!open)}
      >
        {title}
        <motion.span aria-hidden initial={false} transition={transition}
          animate={{ rotate: open ? 225 : 45 }} />
      </motion.button>
      <motion.div
        id={id}
        inert={!open}
        aria-hidden={!open}
        initial={false}
        animate={{ height: open ? "auto" : 0 }}
        transition={transition}
        style={{ overflow: "hidden" }}
      >
        <motion.div className="fk-content" initial={false} transition={transition}
          style={{ transformOrigin: "50% 0%" }}
          animate={{
            y: open || reduced ? 0 : depth ? -18 : -8,
            scaleX: depth && !open ? .94 : 1,
            scaleY: depth && !open ? .86 : 1,
            opacity: open ? 1 : 0,
          }}>
          {children}
        </motion.div>
      </motion.div>
    </section>
  );
}

export function FlowButton({
  children,
  disabled,
  magnetic = false,
  loading = false,
  variant = "primary",
  iconOnly = false,
  size,
  className,
  type = "button",
  ...button
}: Omit<ComponentPropsWithRef<"button">, "children"> & {
  children: ReactNode;
  magnetic?: boolean | "tilt";
  loading?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** Overrides provider size (default medium). regular aliases medium. */
  size?: FlowSize | "regular";
  /** Square icon button. Provide an accessible name via aria-label or aria-labelledby. */
  iconOnly?: boolean;
}) {
  const [press, setPress] = useState<{ x: number; y: number } | null>(null);
  const { reduced, transition, size: globalSize } = useFlow("FlowButton");
  const blocked = disabled || loading;
  const pressed = !!press && !blocked;
  const enabled = magnetic && !reduced && !blocked;
  const tilt = enabled && magnetic === "tilt";
  const options = "mass" in transition ? transition : {};
  const x = useSpring(0, options);
  const y = useSpring(0, options);
  const magneticStyle = enabled ? {
    x, y, "--fk-light-x": x, "--fk-light-y": y,
    "--fk-press-x": tilt && press ? `${-press.x * 6}px` : "0px",
    "--fk-press-y": tilt && press ? `${2 - press.y * 4}px` : "2px",
  } : undefined;
  function reset() {
    x.set(0);
    y.set(0);
    setPress(null);
  }
  useEffect(() => {
    if (!enabled) { x.jump(0); y.jump(0); }
    if (blocked) setPress(null);
  }, [enabled, blocked, x, y]);
  return (
    <button
      {...button}
      type={type}
      className={className ? `fk-button ${className}` : "fk-button"}
      data-variant={variant}
      data-tilt={tilt}
      data-pressed={pressed}
      data-reduced={reduced}
      data-size={size ?? (globalSize === "medium" ? "regular" : globalSize)}
      data-flow-size={size === "regular" ? "medium" : size ?? globalSize}
      data-icon-only={iconOnly || undefined}
      aria-busy={loading || button["aria-busy"]}
      disabled={blocked}
      onPointerMove={e => {
        button.onPointerMove?.(e);
        if (!enabled || e.pointerType !== "mouse" || e.buttons) return;
        const box = e.currentTarget.getBoundingClientRect();
        x.set(6 * Math.tanh((e.clientX - box.left - box.width / 2) / 46));
        y.set(3 * Math.tanh((e.clientY - box.top - box.height / 2) / 16));
      }}
      onPointerDown={(e) => {
        button.onPointerDown?.(e);
        if (e.defaultPrevented || e.button !== 0 || blocked) return;
        if (tilt) {
          const box = e.currentTarget.getBoundingClientRect();
          setPress({ x: (e.clientX - box.left) / box.width - .5, y: (e.clientY - box.top) / box.height - .5 });
        } else setPress({ x: 0, y: 0 });
      }}
      onPointerUp={e => { setPress(null); button.onPointerUp?.(e); }}
      onPointerLeave={e => { reset(); button.onPointerLeave?.(e); }}
      onPointerCancel={e => { reset(); button.onPointerCancel?.(e); }}
      onBlur={e => { reset(); button.onBlur?.(e); }}
      onKeyDown={(e) => {
        button.onKeyDown?.(e);
        if (!e.defaultPrevented && !e.repeat && (e.key === " " || e.key === "Enter")) setPress({ x: 0, y: 0 });
      }}
      onKeyUp={e => { setPress(null); button.onKeyUp?.(e); }}
    >
      <motion.span
        className="fk-button-face"
        style={magneticStyle}
        initial={false}
        animate={{
          scale: pressed && !reduced ? .95 : 1,
          rotateX: tilt && press ? -press.y * 18 : 0,
          rotateY: tilt && press ? press.x * 12 : 0,
        }}
        transition={transition}
      >
        {children}
      </motion.span>
      {loading && <motion.span aria-hidden className="fk-spinner"
        animate={{ rotate: reduced ? 0 : 360 }}
        transition={reduced ? { duration: 0 } : { duration: .8, repeat: Infinity, ease: "linear" }} />}
    </button>
  );
}

function SortRow({ target, pitch, held, momentum, children }: {
  target: number;
  pitch: number;
  held: boolean;
  momentum: boolean;
  children: ReactNode;
}) {
  const { transition, reduced } = useFlow("SortableList");
  const y = useMotionValue(target);
  const previousPitch = useRef(pitch);
  const grabbed = useRef(false);
  useLayoutEffect(() => {
    const wasHeld = grabbed.current;
    grabbed.current = held;
    if (previousPitch.current !== pitch) {
      previousPitch.current = pitch;
      y.jump(target);
      return;
    }
    if (reduced || held) {
      if (held && wasHeld && !reduced) y.set(target);
      else y.jump(target);
      return;
    }
    if (wasHeld) {
      // Carry only a short tail of the gesture into the already chosen slot.
      const limit = momentum ? pitch * 6 : 0;
      const velocity = Math.max(-limit, Math.min(limit, y.getVelocity()));
      animate(y, target, { ...transition, velocity });
    } else if (target !== y.get() || y.isAnimating()) animate(y, target, transition);
  }, [target, held, reduced, momentum, pitch, transition, y]);
  return <motion.div className={`fk-row${held ? " fk-held" : ""}`} style={{ height: pitch, y }}>
    {children}
  </motion.div>;
}

type Drag = {
  id: number;
  key: string;
  from: number;
  to: number;
  start: number;
  startX: number;
  pull: number;
  outside: boolean;
  pending: boolean;
  offset: number;
  grab: number;
  balance: number;
  tilt: number;
  scrollSpeed: number;
  time: number;
  clientX: number;
  clientY: number;
};

const sortPitches = { mini: 48, small: 60, medium: 80, large: 96 };

/** Fixed-pitch sortable list. Only a valid release or keyboard action commits. */
export function SortableList<T>({
  items,
  itemKey,
  label,
  renderItem,
  onChange,
  pitch: explicitPitch,
  size,
  magnetic = false,
  visibleRows,
}: {
  items: readonly T[];
  itemKey: (item: T) => string;
  label: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  onChange: (next: T[]) => void;
  pitch?: number;
  size?: FlowSize;
  magnetic?: boolean;
  visibleRows?: number;
}) {
  const [press, setPress] = useState<Drag | null>(null);
  const pending = press?.pending ? press : null;
  const drag = press?.pending ? null : press;
  const [message, setMessage] = useState("");
  const { reduced, transition, en, size: inherited } = useFlow("SortableList");
  const controlSize = size ?? inherited;
  const pitch = explicitPitch ?? sortPitches[controlSize];
  const tactile = !reduced;
  const magnet = magnetic && tactile;
  const viewport = useRef<HTMLDivElement>(null);
  const firstVisible = useRef(0);
  const list = useRef<HTMLDivElement>(null);
  const keyboardMove = useRef<{ key: string; grip: HTMLButtonElement } | null>(null);
  const help = useId();
  const scrollable = !!visibleRows && visibleRows < items.length;
  const keys = JSON.stringify(items.map(itemKey));
  useLayoutEffect(() => {
    const move = keyboardMove.current;
    keyboardMove.current = null;
    const node = viewport.current;
    if (!move || !node || move.grip !== document.activeElement) return;
    // Follow the accepted slot, not the row's in-flight spring position.
    const index = items.findIndex(item => itemKey(item) === move.key);
    if (index < 0) return;
    const top = index * pitch;
    if (top < node.scrollTop) node.scrollTop = top;
    else if (top + pitch > node.scrollTop + node.clientHeight)
      node.scrollTop = top + pitch - node.clientHeight;
  }, [keys, pitch, visibleRows]);
  useLayoutEffect(() => {
    if (viewport.current) viewport.current.scrollTop = firstVisible.current * pitch;
    else firstVisible.current = 0;
  }, [pitch, scrollable]);
  useLayoutEffect(() => setPress(null), [keys, pitch, magnetic, visibleRows]);
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      setPress((current) =>
        current === pending ? { ...pending, pending: false } : current,
      );
    }, 260);
    return () => clearTimeout(timer);
  }, [pending]);
  useEffect(() => {
    // Let a swipe scroll normally until the long press lifts the row.
    const node = list.current!;
    const move = (e: TouchEvent) => {
      if (e.cancelable && (e.target as Element).closest(".fk-held"))
        e.preventDefault();
    };
    node.addEventListener("touchmove", move, { passive: false });
    return () => node.removeEventListener("touchmove", move);
  }, [scrollable]);
  useEffect(() => {
    if (!press) return;
    const cancel = () => setPress(null);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel();
    };
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", cancel);
    };
  }, [press?.id]);

  function commit(from: number, to: number, grip?: HTMLButtonElement) {
    keyboardMove.current = null;
    if (from === to || to < 0 || to >= items.length) return;
    if (grip && viewport.current) keyboardMove.current = { key: itemKey(items[from]), grip };
    onChange(moveItem(items, from, to));
    setMessage(`${label(items[from])} → ${to + 1} / ${items.length}`);
  }
  function position(event: Pick<ReactPointerEvent, "clientX" | "clientY" | "timeStamp">, active: Drag) {
    const box = list.current!.getBoundingClientRect();
    const clip = viewport.current?.getBoundingClientRect() ?? box;
    const offset = event.clientY - box.top - active.grab;
    const valid =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= Math.max(box.top, clip.top) &&
      event.clientY <= Math.min(box.bottom, clip.bottom);
    const nearest = Math.min(
      items.length - 1,
      Math.max(0, Math.round(offset / pitch)),
    );
    const to = !valid
      ? active.from
      : Math.abs(offset / pitch - active.to) > 0.56
        ? nearest
        : active.to;
    const edge = Math.max(0, Math.min((items.length - 1) * pitch, offset));
    const extra = offset - edge;
    // Reuse the hit-test bounds so a stationary drag in the middle needs no frame loop.
    let scrollSpeed = 0;
    if (valid && viewport.current && Math.abs(event.clientY - active.start) > 4) {
      const band = Math.min(56, clip.height / 4);
      if (box.bottom > clip.bottom && event.clientY > clip.bottom - band)
        scrollSpeed = (1 - (clip.bottom - event.clientY) / band) ** 2;
      else if (box.top < clip.top && event.clientY < clip.top + band)
        scrollSpeed = -((1 - (event.clientY - clip.top) / band) ** 2);
    }
    return {
      ...active,
      scrollSpeed,
      clientX: event.clientX,
      clientY: event.clientY,
      time: event.timeStamp,
      tilt: magnet ? Math.tanh((event.clientY - active.clientY) / Math.max(5, event.timeStamp - active.time)) : 0,
      to,
      outside: !valid,
      pull: tactile ? Math.tanh((event.clientX - active.startX) / 64) : 0,
      // Resistance only affects the visual offset, never the destination.
      offset: tactile
        ? edge + extra / (1 + 3 * Math.abs(extra) / pitch)
        : Math.max(-pitch / 3, Math.min(box.height - (pitch * 2) / 3, offset)),
    };
  }
  useEffect(() => {
    if (!drag?.tilt) return;
    const timer = setTimeout(() => setPress(p => p === drag ? { ...p, tilt: 0 } : p), 55);
    return () => clearTimeout(timer);
  }, [drag]);
  const currentDrag = useRef(drag);
  useLayoutEffect(() => { currentDrag.current = drag; });
  const scrolling = !!drag?.scrollSpeed;
  useEffect(() => {
    const node = viewport.current;
    if (!node || !scrolling) return;
    let last = performance.now();
    let remainder = 0;
    let frame = requestAnimationFrame(scroll);
    function scroll(now: number) {
      const active = currentDrag.current;
      if (!node || !active?.scrollSpeed) return;
      frame = requestAnimationFrame(scroll);
      const dt = Math.max(0, Math.min(32, now - last));
      last = now;
      remainder += active.scrollSpeed * dt * .65;
      const step = Math.trunc(remainder);
      remainder -= step;
      if (!step) return;
      const before = node.scrollTop;
      node.scrollTop += step;
      if (before !== node.scrollTop) {
        const next = position({ ...active, timeStamp: now }, active);
        setPress(p => p === active ? next : p);
      }
    }
    return () => cancelAnimationFrame(frame);
  }, [scrolling, drag?.id, magnet, pitch, items.length]);
  const rows = (
    <div
      ref={list}
      className="fk-list"
      data-flow-size={controlSize}
      role="list"
      style={{ height: pitch * items.length }}
    >
      <span className="fk-sr" id={help}>
        {en ? "Drag or use the up and down arrow keys to reorder. Escape cancels dragging." : "拖动排序，或按上、下方向键移动，Esc 取消拖动。"}
      </span>
      <span className="fk-sr" role="status">
        {message}
      </span>
      {drag && (
        <motion.div
          className="fk-slot"
          initial={false}
          style={{ top: 5, height: pitch - 10 }}
          animate={{ y: drag.to * pitch, opacity: drag.outside ? 0 : 1 }}
          transition={transition}
        />
      )}
      {items.map((item, index) => {
        const key = itemKey(item);
        const held = drag?.key === key;
        const lifted = held && tactile;
        let target = index;
        const delta = drag ? drag.offset / pitch - drag.to : 0;
        let preview = 0;
        if (drag && !held) {
          if (index > drag.from && index <= drag.to) target--;
          if (index < drag.from && index >= drag.to) target++;
          if (magnet && !drag.outside && target === drag.to + Math.sign(delta))
            preview = -Math.sign(delta) * Math.min(.18, delta * delta * .62) * pitch;
        }
        const snap = magnet && held && !drag.outside && Math.abs(delta) < .5
          ? -Math.sin(delta * 2 * Math.PI) * pitch * .038 : 0;
        return (
          <SortRow key={key} pitch={pitch} held={held} momentum={magnet}
            target={held ? drag.offset + snap : target * pitch + preview}
          >
            <motion.div
              role="listitem"
              className="fk-item"
              initial={false}
              animate={{
                scale: lifted && !drag.outside ? (magnet ? 1.025 : 1.035) : 1,
                x: lifted ? drag.pull * 10 : 0,
                rotate: !lifted ? 0 : magnet
                  ? drag.pull * 1.45 + drag.balance * (.85 + 1.55 * drag.tilt)
                  : drag.pull * 1.6 + .65 * Math.tanh(drag.offset / pitch - drag.from),
                opacity: held && drag.outside ? .72 : 1,
              }}
              transition={magnet && !held && "damping" in transition
                ? { ...transition, scale: { ...transition, damping: transition.damping * .72 } }
                : transition}
              onPointerDown={(e) => {
                if (press || e.button !== 0 || !e.isPrimary) return;
                const target = e.target as Element;
                const grip = target.closest(".fk-grip");
                const control = target.closest(
                  "a,button,input,textarea,select,label,summary,[contenteditable],[role=button],[tabindex],[data-no-drag]",
                );
                if (!grip && e.currentTarget.contains(control)) return;
                const { top, left, width } = e.currentTarget.parentElement!.getBoundingClientRect();
                e.currentTarget.setPointerCapture(e.pointerId);
                setPress({
                  id: e.pointerId,
                  key,
                  from: index,
                  to: index,
                  start: e.clientY,
                  startX: e.clientX,
                  clientX: e.clientX,
                  clientY: e.clientY,
                  balance: 1 - 2 * (e.clientX - left) / width,
                  tilt: 0,
                  scrollSpeed: 0,
                  time: e.timeStamp,
                  pull: 0,
                  outside: false,
                  pending: e.pointerType === "touch" && !grip,
                  offset: top - list.current!.getBoundingClientRect().top,
                  grab: e.clientY - top,
                });
              }}
              onPointerMove={(e) => {
                if (press?.id !== e.pointerId) return;
                if (press.pending) {
                  if (Math.hypot(e.clientX - press.startX, e.clientY - press.start) > 6)
                    setPress(null);
                } else if (held) setPress(position(e, press));
              }}
              onPointerUp={(e) => {
                if (press?.id !== e.pointerId) return;
                setPress(null);
                if (held && Math.abs(e.clientY - drag.start) > 4)
                  commit(drag.from, position(e, drag).to);
              }}
              onLostPointerCapture={(e) => {
                if (press?.id === e.pointerId) setPress(null);
              }}
              onPointerCancel={(e) => {
                if (press?.id === e.pointerId) setPress(null);
              }}
              onContextMenu={(e) => {
                if (press?.key === key) e.preventDefault();
              }}
              onDragStart={(e) => {
                if (press?.key === key) e.preventDefault();
              }}
            >
              <button
                type="button"
                className="fk-grip"
                aria-label={`${en ? "Move" : "移动"} ${label(item)}`}
                aria-describedby={help}
                onKeyDown={(e) => {
                  if (!press && ["ArrowUp", "ArrowDown"].includes(e.key)) {
                    e.preventDefault();
                    commit(index, index + (e.key === "ArrowUp" ? -1 : 1), e.currentTarget);
                  }
                }}
              >
                <span aria-hidden="true" />
              </button>
              {renderItem(item)}
            </motion.div>
          </SortRow>
        );
      })}
    </div>
  );
  return scrollable
    ? <FlowScrollbar size={controlSize}><div ref={viewport} className="fk-scroll-list"
        onScroll={e => { firstVisible.current = e.currentTarget.scrollTop / pitch; }}
        style={{ maxHeight: visibleRows * pitch }}>{rows}</div></FlowScrollbar>
    : rows;
}
