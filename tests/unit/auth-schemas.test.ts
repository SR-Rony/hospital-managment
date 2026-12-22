import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema, resetPasswordSchema } from "@/features/auth/schemas";

describe("registerSchema", () => {
  it("accepts valid registration input", () => {
    const result = registerSchema.safeParse({
      fullName: "Jane Doe",
      email: "jane@example.com",
      phone: "",
      password: "a-strong-password",
    });
    expect(result.success).toBe(true);
  });

  it("lowercases and trims the email", () => {
    const result = registerSchema.safeParse({
      fullName: "Jane Doe",
      email: "  JANE@EXAMPLE.COM  ",
      password: "a-strong-password",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("jane@example.com");
    }
  });

  it("rejects a password shorter than 10 characters", () => {
    const result = registerSchema.safeParse({
      fullName: "Jane Doe",
      email: "jane@example.com",
      password: "short1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({
      fullName: "Jane Doe",
      email: "not-an-email",
      password: "a-strong-password",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("requires a non-empty password but does not enforce length", () => {
    const result = loginSchema.safeParse({ email: "jane@example.com", password: "x" });
    expect(result.success).toBe(true);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({ email: "jane@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("rejects mismatched passwords", () => {
    const result = resetPasswordSchema.safeParse({
      token: "abc",
      password: "a-strong-password",
      confirmPassword: "a-different-password",
    });
    expect(result.success).toBe(false);
  });

  it("accepts matching passwords", () => {
    const result = resetPasswordSchema.safeParse({
      token: "abc",
      password: "a-strong-password",
      confirmPassword: "a-strong-password",
    });
    expect(result.success).toBe(true);
  });
});
