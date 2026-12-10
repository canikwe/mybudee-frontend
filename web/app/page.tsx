"use client";

import Homepage from "@/src/containers/Homepage";
import { RequireUser } from "@/src/routes/guards";

export default function DashboardPage() {
  return (
    <RequireUser>
      <Homepage />
    </RequireUser>
  );
}
