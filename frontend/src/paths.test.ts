import { describe, expect, it } from "vitest";
import { pathAllowed, pathMatches } from "./paths.ts";

describe("pathMatches", () => {
  it("matches a page and everything under it", () => {
    expect(pathMatches("/config", "/config/integrations")).toBe(true);
  });

  it("matches * within one part", () => {
    expect(pathMatches("/*/cameras", "/lovelace/cameras")).toBe(true);
    expect(pathMatches("/dashboard-*", "/dashboard-home/0")).toBe(true);
  });

  it("doesn't match a path that only starts with the same text", () => {
    expect(pathMatches("/config", "/configurator")).toBe(false);
  });
});

describe("pathAllowed", () => {
  it("shows everywhere but the excluded pages when nothing is included", () => {
    expect(pathAllowed("/lovelace/0", [], ["/config"])).toBe(true);
    expect(pathAllowed("/config/areas", [], ["/config"])).toBe(false);
  });

  it("only shows on included pages when some are listed", () => {
    expect(pathAllowed("/lovelace/0", ["/lovelace", "/home"], [])).toBe(true);
    expect(pathAllowed("/config", ["/lovelace", "/home"], [])).toBe(false);
  });

  it("lets an exclude win inside an include", () => {
    expect(pathAllowed("/lovelace/cameras", ["/lovelace"], ["/*/cameras"])).toBe(
      false,
    );
  });

  it("ignores blank rows, so an empty include row doesn't hide it everywhere", () => {
    expect(pathAllowed("/config", [""], [])).toBe(true);
  });
});
