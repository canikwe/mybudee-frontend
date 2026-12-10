"use client";

import Login from "@/src/views/Login/Login";
import { GuestOnly } from "@/src/routes/guards";

export default function LoginPage() {
  return (
    <GuestOnly>
      <Login />
    </GuestOnly>
  );
}
