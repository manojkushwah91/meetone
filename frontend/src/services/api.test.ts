import { describe, it, expect } from "vitest";
import { apiService } from "./api";

describe("apiService", () => {
  it("exposes core API methods used by the app", () => {
    expect(typeof apiService.login).toBe("function");
    expect(typeof apiService.register).toBe("function");
    expect(typeof apiService.getCompanions).toBe("function");
    expect(typeof apiService.getCompanionById).toBe("function");
    expect(typeof apiService.createSession).toBe("function");
    expect(typeof apiService.getWallet).toBe("function");
    expect(typeof apiService.getMe).toBe("function");
  });
});
