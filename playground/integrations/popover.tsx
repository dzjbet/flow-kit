import { useRef, useState } from "react";
import { FlowButton, FlowPopover } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, toggle] = useState(false);
  return <>
    <FlowButton ref={anchor} aria-haspopup="dialog" aria-expanded={open}
      onClick={() => toggle(!open)}>站点说明</FlowButton>
    <FlowPopover anchor={anchor} placement={enabled ? "right" : "left"} label="站点说明" open={open} onChange={toggle}>
      空间不足时，面板会尝试反向或上下展开。
    </FlowPopover>
  </>;
}
