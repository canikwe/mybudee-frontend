import { Paths } from "./guards";

// Where the catch-all page sends a path no page matched. A path with capitals
// goes to its lowercase form, which a page may match (react-router matched
// paths whatever their case); anything else goes to the dashboard.
export function catchAllTarget(pathname: string): string {
  const lower = pathname.toLowerCase();
  return lower === pathname ? Paths.ROOT : lower;
}
