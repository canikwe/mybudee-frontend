"use client";

import { usePathname } from "next/navigation";
import { Paths, Redirect } from "@/src/routes/guards";
import { catchAllTarget } from "@/src/routes/catchAll";

// Any other path goes to the dashboard, like the old app's catch-all
// <Redirect from="*" to="/" />. react-router also matched paths whatever their
// case, so /STATUS or /Friends goes to its lowercase page first.
export default function CatchAllPage() {
  const pathname = usePathname() ?? Paths.ROOT;
  return <Redirect to={catchAllTarget(pathname)} />;
}
