"use client";

import React from "react";
import dynamic from "next/dynamic";

// Every page renders in the browser only, as in the old app: the store reads
// localStorage and the UI libraries expect a DOM. With ssr: false, Next.js
// prerenders an empty shell and the app mounts on the client.
const AppShell = dynamic(() => import("@/src/AppShell"), { ssr: false });

export default function ClientRoot({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
