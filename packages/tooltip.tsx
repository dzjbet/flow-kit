"use client";
import { cloneElement, createContext, useContext, useEffect, useId, useLayoutEffect, useMemo,
  useRef, useState, type ReactElement, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useIsPresent, useMotionValue, useTransform } from "motion/react";
import { useFlow, useFlowSettings, type FlowSize } from "./provider.js";
import { useFloating, type FloatingBox } from "./floating.js";

type Tip = { text: string; placement?: "top" | "bottom"; size?: FlowSize };
type Target = Tip & { anchor: RefObject<HTMLSpanElement | null> };
type Props = Tip & { delay?: number; children: ReactElement<{ "aria-describedby"?: string }> };

function Bubble({ anchor, text, size, placement = "top", keep, leave }: Target & { keep: () => void; leave: () => void }) {
  const [box, place] = useState<FloatingBox>();
  const ref = useFloating(anchor, placement, place);
  const present = useIsPresent();
  // Measure at natural size independently of the moving surface, so resizing cannot feed back into placement.
  return <div ref={ref} popover="manual" className="fk-popover fk-tip-measure" data-text={text}
    data-flow-size={size} aria-hidden={!present} inert={!present}>
    {box && <Surface box={box} text={text} keep={keep} leave={leave} />}
  </div>;
}

function Surface({ box, text, keep, leave }: { box: FloatingBox; text: string; keep: () => void; leave: () => void }) {
  const { transition, reduced } = useFlow("FlowTooltip");
  const hidden = { opacity: 0, scale: reduced ? 1 : .92 };
  const width = useMotionValue(box.width);
  const height = useMotionValue(box.height);
  // Reveal within the padding, never while a line would extend past the surface.
  const opacity = useTransform(() => Math.max(0, Math.min(1,
    (width.get() - box.width + 16) / 12, (height.get() - box.height + 10) / 8)));
  return <motion.div role="tooltip" className="fk-tooltip" onPointerEnter={keep} onPointerLeave={leave}
      style={{ width, height }} initial={{ ...hidden, x: box.left, y: box.top }}
      animate={{ opacity: 1, scale: 1, x: box.left, y: box.top, width: box.width, height: box.height }}
      exit={hidden} transition={transition}>
      <motion.i aria-hidden initial={false} animate={{ x: box.arrow - 4, y: box.above ? box.height - 4 : -4, rotate: 45 }}
        transition={transition} />
      <motion.span style={{ width: box.width, opacity }}>{text}</motion.span>
    </motion.div>;
}

function useTooltipGroup() {
  const [active, setActive] = useState<Target | null>(null);
  const controls = useMemo(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let current: Target | null = null;
    let visible = false;
    const keep = () => clearTimeout(timer);
    function close() {
      keep();
      visible = false;
      current = null;
      setActive(null);
    }
    function show() {
      visible = true;
      setActive(current);
    }
    function enter(target: Target, delay: number) {
      keep();
      current = target;
      if (visible || !delay) show();
      else timer = setTimeout(show, delay);
    }
    function leave() {
      keep();
      if (visible) timer = setTimeout(close, 120);
      else close();
    }
    function update(target: Target) {
      if (current?.anchor !== target.anchor) return;
      current = target;
      if (visible) setActive(target);
    }
    return { enter, leave, keep, close, update, owns: (anchor: Target["anchor"]) => current?.anchor === anchor };
  }, []);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !active) return;
      e.preventDefault();
      e.stopPropagation();
      controls.close();
    };
    if (active) document.addEventListener("keydown", escape, true);
    window.addEventListener("blur", controls.close);
    return () => {
      document.removeEventListener("keydown", escape, true);
      window.removeEventListener("blur", controls.close);
    };
  }, [controls, active]);
  useEffect(() => controls.keep, [controls]);
  return { active, controls };
}

const Group = createContext<ReturnType<typeof useTooltipGroup>["controls"] | null>(null);

export function FlowTooltipGroup({ children }: { children: ReactNode }) {
  const { active, controls } = useTooltipGroup();
  return <Group.Provider value={controls}>
    {children}
    <AnimatePresence>{active && <Bubble {...active} keep={controls.keep} leave={controls.leave} />}</AnimatePresence>
  </Group.Provider>;
}

export function FlowTooltip(props: Props) {
  const trigger = <Trigger {...props} />;
  return useContext(Group) ? trigger : <FlowTooltipGroup>{trigger}</FlowTooltipGroup>;
}

function Trigger({ children, text, placement, size, delay = 320 }: Props) {
  const group = useContext(Group)!;
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const inherited = useFlowSettings().size;
  const target = useMemo(() => ({ anchor, text, placement, size: size ?? inherited }),
    [text, placement, size, inherited]);
  useLayoutEffect(() => group.update(target), [group, target]);
  useLayoutEffect(() => () => { if (group.owns(anchor)) group.close(); }, [group]);
  return <span ref={anchor} className="fk-tip-anchor"
    onPointerEnter={e => { if (e.pointerType !== "touch") group.enter(target, delay); }}
    onPointerLeave={() => { if (group.owns(anchor)) group.leave(); }}
    onPointerDown={group.close} onBlur={() => { if (group.owns(anchor)) group.leave(); }}
    onFocus={e => { if (e.target.matches(":focus-visible")) group.enter(target, 0); }}>
    {cloneElement(children, { "aria-describedby": [children.props["aria-describedby"], id].filter(Boolean).join(" ") })}
    <span hidden id={id}>{text}</span>
  </span>;
}
