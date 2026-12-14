"use client";

import Calendar from "@/src/components/Calendar";
import { RequireUser } from "@/src/routes/guards";

export default function CalendarPage() {
  return (
    <RequireUser>
      <Calendar />
    </RequireUser>
  );
}
