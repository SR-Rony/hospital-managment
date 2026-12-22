import "@testing-library/jest-dom/vitest";

// Vitest sets NODE_ENV="test" automatically; @types/node marks it readonly,
// so we don't reassign it here. Only fill in the remaining required vars.
process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/hospital_platform_test";
process.env.SESSION_SECRET ??= "test-session-secret-please-override-32-bytes-minimum";
process.env.APP_URL ??= "http://localhost:3000";
