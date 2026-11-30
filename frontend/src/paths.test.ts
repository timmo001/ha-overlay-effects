import { describe, expect, it } from "vitest";
import { pathMatches } from "./paths.ts";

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
