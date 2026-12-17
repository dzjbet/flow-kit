"use client";
import type { ReactNode } from "react";
import { FlowAppearance, FlowProvider } from "@flowkit-ui/react";
import "@flowkit-ui/react/style.css";

// If your app already has a provider, merge the options there instead.
export function FlowRoot({ children }: { children: ReactNode }) {
  return <FlowProvider storageKey="app.flowkit.appearance">
    <FlowAppearance />
    {children}
  </FlowProvider>;
}
