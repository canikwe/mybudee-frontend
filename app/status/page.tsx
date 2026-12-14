"use client";

import Status from "@/src/views/Status/Status";

// Public, like the old app's /status: no login needed, and App keeps it on
// screen while a saved login is still being checked.
export default function StatusPage() {
  return <Status />;
}
