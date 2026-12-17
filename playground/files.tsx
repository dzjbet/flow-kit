import { useEffect, useState } from "react";
import { FlowButton, FlowCheckbox, FlowContextMenu, FlowDialog, FlowSelector } from "../packages";

const files = ["歌词.txt", "脚本.txt", "曲序.txt", "清单.txt"];
const contents = ["海风吹过夏夜", "镜头一：日落", "01 · Blue Hour", "封面、母带、歌词"];

export function Files() {
  const [folder, choose] = useState(0);
  const [archive, store] = useState<string[]>([]);
  const [selected, select] = useState<string[]>([]);
  const [file, preview] = useState("");
  const [box, draw] = useState<{ id: number; x: number; y: number; left: number; top: number;
    width: number; height: number; hits: string[] } | null>(null);
  const visible = files.filter(name => archive.includes(name) === !!folder);
  const target = folder ? "还原" : "归档";
  function move(ids: string[]) {
    store(folder ? archive.filter(id => !ids.includes(id)) : [...archive, ...ids]);
    select([]);
  }
  useEffect(() => {
    if (!box) return;
    const cancel = () => draw(null);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") cancel(); };
    window.addEventListener("keydown", key);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", cancel);
    };
  }, [box?.id]);
  return <div style={{ width: "100%" }}>
    <FlowSelector label="文件夹" items={["工作区", `归档 (${archive.length})`]} value={folder}
      onChange={i => { choose(i); select([]); draw(null); }} />
    <div style={{ position: "relative", padding: "22px 10px", minHeight: 90, userSelect: "none" }}
      onPointerDown={e => {
        if (e.button || e.pointerType !== "mouse" || e.target !== e.currentTarget) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        draw({ id: e.pointerId, x: e.clientX, y: e.clientY, left: 0, top: 0, width: 0, height: 0, hits: [] });
      }} onPointerMove={e => {
        if (box?.id !== e.pointerId) return;
        const root = e.currentTarget.getBoundingClientRect();
        const left = Math.min(box.x, e.clientX), top = Math.min(box.y, e.clientY);
        const width = Math.abs(box.x - e.clientX), height = Math.abs(box.y - e.clientY);
        const hits = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-file]")).filter(el => {
          const r = el.getBoundingClientRect();
          return r.left < left + width && r.right > left && r.top < top + height && r.bottom > top;
        }).map(el => el.dataset.file!);
        draw({ ...box, left: left - root.left, top: top - root.top, width, height, hits });
      }} onPointerUp={e => {
        if (box?.id === e.pointerId) { select(box.hits); draw(null); }
      }} onLostPointerCapture={() => draw(null)} onPointerCancel={() => draw(null)}>
      {visible.map(name => <div key={name} data-file={name} style={{ display: "flex", alignItems: "center",
        justifyContent: "space-between", flexWrap: "wrap", gap: 4, padding: 4 }}
        draggable onDragStart={e => e.dataTransfer.setData("application/x-flow-demo", name)}>
        <FlowCheckbox label={name} checked={(box?.hits ?? selected).includes(name)}
          onChange={v => select(v ? [...selected, name] : selected.filter(n => n !== name))} />
        <FlowContextMenu label={`${name}操作`} items={[{ id: "open", label: "预览文本" }, { id: "move", label: target }]}
          onSelect={id => id === "open" ? preview(name) : move([name])}>•••</FlowContextMenu>
      </div>)}
      {!visible.length && <p>空文件夹</p>}
      {box && <div aria-hidden style={{ position: "absolute", pointerEvents: "none", left: box.left, top: box.top,
        width: box.width, height: box.height, background: "var(--flow-soft)", opacity: .5, outline: "1px solid var(--flow-accent)" }} />}
    </div>
    <div style={{ padding: 10, border: "1px dashed var(--flow-border)", borderRadius: 12 }}
      onDragOver={e => { if (e.dataTransfer.types.includes("application/x-flow-demo")) e.preventDefault(); }}
      onDrop={e => {
        e.preventDefault();
        const name = e.dataTransfer.getData("application/x-flow-demo");
        if (visible.includes(name)) move(selected.includes(name) ? selected : [name]);
      }}>
      <FlowButton disabled={!selected.length} onClick={() => move(selected)}>{target} {selected.length} 项</FlowButton> 或拖到这里
    </div>
    <FlowDialog label="文本预览" open={!!file} fromTrigger={false} onChange={() => preview("")}>
      <strong>{file}</strong><p>{contents[files.indexOf(file)]}</p>
    </FlowDialog>
  </div>;
}
