"use client";

import React from "react";
import { DemoSessionProvider } from "@/lib/demo-session";
import { ToastProvider } from "@/components/ToastRegion";

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <DemoSessionProvider>{children}</DemoSessionProvider>
    </ToastProvider>
  );
}
