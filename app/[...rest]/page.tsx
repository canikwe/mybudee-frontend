"use client";

import { Paths, Redirect } from "@/src/routes/guards";

// Any path without a page yet goes to the dashboard, like the old app's
// catch-all <Redirect from="*" to="/" />. Pages still in the old app land here
// until they are rebuilt.
export default function CatchAllPage() {
  return <Redirect to={Paths.ROOT} />;
}
