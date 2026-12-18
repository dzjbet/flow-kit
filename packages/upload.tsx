"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FlowButton } from "./index.js";
import { useFlowSettings, type FlowSize } from "./provider.js";

/** The host owns transport and must reject failed uploads. */
export function FlowUpload({ label, onUpload, maxBytes, size }: {
  size?: FlowSize;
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
  const en = useFlowSettings().locale === "en-US";
  const [message, report] = useState<"multiple" | "large" | "busy" | "failed" | "cancelled" | { uploaded: string } | null>(null);
  const messages = {
    multiple: en ? "Choose one file at a time" : "请一次选择一个文件",
    large: en ? `File exceeds ${maxBytes} bytes` : `文件超过 ${maxBytes} 字节`,
    busy: en ? "Uploading" : "上传中",
    failed: en ? "Upload failed. Try again." : "上传失败，请重试",
    cancelled: en ? "Cancelled" : "已取消",
  };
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
    const error = files.length > 1 ? "multiple" :
      maxBytes != null && files[0].size > maxBytes ? "large" : null;
    select(error ? null : files[0]);
    report(error);
  }
  async function upload() {
    if (!file || request.current) return;
    const task = new AbortController();
    request.current = task;
    stop.current?.focus({ preventScroll: true });
    wait(true);
    report("busy");
    try {
      await onUpload(file, task.signal);
      if (task.signal.aborted) return;
      clear();
      report({ uploaded: file.name });
    } catch {
      if (!task.signal.aborted) report("failed");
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
    report("cancelled");
  }
  return <div className="fk-upload" role="group" aria-label={label} data-drag={drag}
    onKeyDown={e => { if (file && e.key === "Escape") { e.stopPropagation(); e.preventDefault(); cancel(); } }}
    onDragOver={e => { e.preventDefault(); highlight(!busy && e.dataTransfer.types.includes("Files")); }}
    onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) highlight(false); }}
    onDrop={e => { e.preventDefault(); highlight(false); choose(e.dataTransfer.files); }}>
    <input type="file" hidden ref={input} onChange={e => { choose(e.target.files); e.target.value = ""; }} />
    <strong>{label}</strong>
    <div role="status">{file?.name} {typeof message === "string" ? messages[message] :
      message ? `${message.uploaded} ${en ? "uploaded" : "上传完成"}` :
      !file && (en ? "Drop a file or click to choose" : "拖入一个文件或点击选择")}</div>
    <FlowButton size={size} ref={picker} variant="secondary" disabled={busy} onClick={() => input.current?.click()}>{en ? "Choose file" : "选择文件"}</FlowButton>
    {file && <FlowButton size={size} ref={stop} variant="ghost" onClick={cancel}>{en ? "Cancel" : "取消"}</FlowButton>}
    <FlowButton size={size} disabled={!file} loading={busy} onClick={upload}>{en ? "Upload" : "上传"}</FlowButton>
  </div>;
}
