"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FlowButton } from "./index.js";

/** The host owns transport and must reject failed uploads. */
export function FlowUpload({ label, onUpload, maxBytes }: {
  label: string; onUpload: (file: File, signal: AbortSignal) => Promise<void>; maxBytes?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLButtonElement>(null);
  const stop = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  const request = useRef<AbortController | null>(null);
  const [file, select] = useState<File | null>(null);
  const [drag, highlight] = useState(false);
  const [busy, wait] = useState(false);
  const [message, report] = useState("");
  useEffect(() => () => request.current?.abort(), []);
  useLayoutEffect(() => {
    if (!file && restore.current) picker.current?.focus({ preventScroll: true });
    restore.current = false;
  }, [file]);
  function clear() {
    restore.current = document.activeElement === stop.current;
    select(null);
  }
  function choose(files: FileList | null) {
    if (request.current || !files?.length) return;
    const error = files.length > 1 ? "请一次选择一个文件" :
      maxBytes != null && files[0].size > maxBytes ? `文件超过 ${maxBytes} 字节` : "";
    select(error ? null : files[0]);
    report(error);
  }
  async function upload() {
    if (!file || request.current) return;
    const task = new AbortController();
    request.current = task;
    stop.current?.focus({ preventScroll: true });
    wait(true);
    report("上传中");
    try {
      await onUpload(file, task.signal);
      if (task.signal.aborted) return;
      clear();
      report(`${file.name} 上传完成`);
    } catch {
      if (!task.signal.aborted) report("上传失败，请重试");
    } finally {
      if (request.current === task && !task.signal.aborted) {
        request.current = null;
        wait(false);
      }
    }
  }
  function cancel() {
    request.current?.abort();
    request.current = null;
    wait(false);
    clear();
    report("已取消");
  }
  return <div className="fk-upload" role="group" aria-label={label} data-drag={drag}
    onKeyDown={e => { if (file && e.key === "Escape") { e.stopPropagation(); e.preventDefault(); cancel(); } }}
    onDragOver={e => { e.preventDefault(); highlight(!busy && e.dataTransfer.types.includes("Files")); }}
    onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) highlight(false); }}
    onDrop={e => { e.preventDefault(); highlight(false); choose(e.dataTransfer.files); }}>
    <input type="file" hidden ref={input} onChange={e => { choose(e.target.files); e.target.value = ""; }} />
    <strong>{label}</strong>
    <div role="status">{file?.name} {message || (!file && "拖入一个文件或点击选择")}</div>
    <FlowButton ref={picker} variant="secondary" disabled={busy} onClick={() => input.current?.click()}>选择文件</FlowButton>
    {file && <FlowButton ref={stop} variant="ghost" onClick={cancel}>取消</FlowButton>}
    <FlowButton disabled={!file} loading={busy} onClick={upload}>上传</FlowButton>
  </div>;
}
