import { useState } from "react";
import { FlowCheckbox, FlowUpload } from "../packages";

export function UploadDemo() {
  const [fail, setFail] = useState(false);
  return <div style={{ display: "grid", justifyItems: "center", gap: 16, maxWidth: "100%" }}>
    <FlowUpload label="模拟上传" maxBytes={10485760} onUpload={(_, signal) => new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => fail ? reject(new Error("模拟失败")) : resolve(), 1200);
      signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
    })} />
    <FlowCheckbox label="模拟失败" checked={fail} onChange={setFail} />
  </div>;
}
