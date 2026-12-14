import { catchAllTarget } from "./catchAll";

describe("catchAllTarget", () => {
  it.each([
    ["/STATUS", "/status"],
    ["/Status/", "/status/"],
    ["/Friends/12", "/friends/12"],
  ])("sends %s to its lowercase path %s", (path, target) => {
    expect(catchAllTarget(path)).toBe(target);
  });

  it.each(["/nowhere", "/status/extra", "/"])("sends %s, a lowercase path with no page, to the dashboard", (path) => {
    expect(catchAllTarget(path)).toBe("/");
  });
});
