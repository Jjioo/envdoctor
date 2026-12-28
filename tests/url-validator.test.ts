import { describe, it, expect } from "vitest";
import { UrlValidator } from "../src/validators/url-validator.js";

describe("UrlValidator", () => {
  const validator = new UrlValidator([
    "DATABASE_URL",
    "API_URL",
  ]);

  it("should accept valid HTTP and HTTPS URLs", () => {
    const env = new Map([
      ["DATABASE_URL", "https://example.com"],
      ["API_URL", "http://localhost:3000"],
    ]);

    expect(validator.validate(env)).toEqual([]);
  });

  it("should reject invalid URLs", () => {
    const env = new Map([
      ["DATABASE_URL", "not-a-url"],
    ]);

    expect(validator.validate(env)[0]?.code).toBe("INVALID_URL");
  });

  it("should reject unsupported protocols", () => {
    const env = new Map([
      ["DATABASE_URL", "ftp://example.com"],
    ]);

    expect(validator.validate(env)[0]?.code).toBe("INVALID_URL");
  });

  it("should skip missing and empty values", () => {
    const env = new Map([
      ["DATABASE_URL", ""],
    ]);

    expect(validator.validate(env)).toEqual([]);
  });
});