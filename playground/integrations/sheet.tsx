import { useState } from "react";
import { BottomSheet, FlowButton } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [snap, set] = useState(0);
  return <>
    <FlowButton onClick={() => set(1)}>打开分档抽屉</FlowButton>
    <BottomSheet label="播放列表" snapPoints={enabled ? [0.4, 0.7, 1] : [0.5, 1]}
      maxHeight={500} depth snap={snap} onChange={set}>
      当前第 {snap} 档。拖动手柄或按方向键调整。
    </BottomSheet>
  </>;
}
