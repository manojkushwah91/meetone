import { describe, it, expect } from "vitest";
import { normalizeApiBaseUrl } from "./apiBaseUrl";

describe("normalizeApiBaseUrl", () => {
  it("defaults to /api when empty", () => {
    expect(normalizeApiBaseUrl(undefined)).toBe("/api");
    expect(normalizeApiBaseUrl("")).toBe("/api");
  });

  it("keeps relative /api", () => {
    expect(normalizeApiBaseUrl("/api")).toBe("/api");
  });

  it("appends /api to absolute host without path", () => {
    expect(normalizeApiBaseUrl("https://meetone-api.onrender.com")).toBe(
      "https://meetone-api.onrender.com/api"
    );
  });

  it("does not double-append when /api present", () => {
    expect(normalizeApiBaseUrl("https://api.example.com/api")).toBe("https://api.example.com/api");
  });

  it("strips trailing slashes before checking /api", () => {
    expect(normalizeApiBaseUrl("https://api.example.com/api/")).toBe("https://api.example.com/api");
  });
});
