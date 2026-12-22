import type { z } from "zod";

/**
 * Maps Zod's built-in issue codes to translation keys under the
 * "validation" namespace (see src/i18n/messages/*.json), so server-side
 * validation errors are localized instead of hard-coded English strings
 * leaking into API responses.
 */
export const zodI18nErrorMap: z.ZodErrorMap = (issue) => {
  switch (issue.code) {
    case "invalid_type":
      if (issue.received === "undefined") {
        return { message: "validation.required" };
      }
      return { message: "validation.invalid" };
    case "too_small":
      return { message: "validation.tooShort" };
    case "too_big":
      return { message: "validation.tooLong" };
    case "invalid_string":
      if (issue.validation === "email") {
        return { message: "validation.invalidEmail" };
      }
      return { message: "validation.invalid" };
    default:
      return { message: "validation.invalid" };
  }
};
