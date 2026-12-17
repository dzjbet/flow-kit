import { FlowAppearance, FlowProvider as Scope, FlowInput } from "../packages";
import { useState } from "react";

export function AppearanceDemo() {
  const [note, edit] = useState("");
  return <Scope storageKey="flowkit.example.appearance">
    <div style={{ padding: 12, display: "grid", gap: 12 }}>
      <FlowAppearance />
      <FlowInput label="备注" value={note} onChange={edit} />
    </div>
  </Scope>;
}
