import { describe, it, expect } from "vitest";
import { env, isTest } from "@/config/env";

describe("src/config/env.ts", () => {
  it("loads successfully under the test environment configured in tests/setup.ts", () => {
    expect(env.DATABASE_URL).toContain("postgresql://");
    expect(env.SESSION_SECRET.length).toBeGreaterThanOrEqual(32);
    expect(isTest).toBe(true);
  });
});
