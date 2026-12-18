import { useState } from "react";
import { FlowButton, FlowCheckbox, FlowInput, FlowKanban, FlowSelector, SplitPane } from "../packages";

export function Projects() {
  const [lanes, set] = useState([
    { id: "queue", label: "排期", cards: ["封面", "文案"] },
    { id: "work", label: "制作", cards: ["母带"] },
    { id: "done", label: "交付", cards: [] as string[] },
  ]);
  const [width, resize] = useState(32);
  const [checked, mark] = useState<string[]>([]);
  const [destination, choose] = useState(1);
  const [notes, edit] = useState<Record<string, string>>({});
  const tasks = lanes.flatMap(lane => lane.cards);
  function transfer() {
    const selected = tasks.filter(id => checked.includes(id));
    set(lanes.map((lane, i) => ({ ...lane,
      cards: lane.cards.filter(id => !checked.includes(id)).concat(i === destination ? selected : []),
    })));
    mark([]);
  }
  return <div style={{ width: "100%" }}>
    <SplitPane label="任务侧栏" value={width} onChange={resize}
      first={<div style={{ display: "grid", gap: 10, padding: 6 }}>
        {tasks.map(id => <FlowCheckbox key={id} label={id} checked={checked.includes(id)}
          onChange={v => mark(v ? [...checked, id] : checked.filter(x => x !== id))} />)}
      </div>}
      second={<div style={{ minWidth: 156 }}>
        <FlowKanban label="发行计划" lanes={lanes} onChange={set} renderCard={id => id} />
      </div>} />
    <p>已选 {checked.length} 项 · 交付 {lanes[2].cards.length} / {tasks.length}</p>
    {checked.length === 1 && <FlowInput label={`${checked[0]}备注`} value={notes[checked[0]] ?? ""}
      onChange={v => edit({ ...notes, [checked[0]]: v })} />}
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
      <div style={{ flex: "1 1 156px" }}>
        <FlowSelector label="目标阶段" items={lanes.map(l => l.label)} value={destination} onChange={choose} />
      </div>
      <FlowButton disabled={!checked.length} onClick={transfer}>移到列尾</FlowButton>
    </div>
  </div>;
}
