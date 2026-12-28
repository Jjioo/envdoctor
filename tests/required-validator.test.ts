import { describe, it, expect } from "vitest";
import { RequiredValidator } from "../src/validators/required-validator.js";

describe("RequiredValidator", () => {
  const validator = new RequiredValidator(["PORT", "DATABASE_URL", "JWT_SECRET"]);

  it("should accept when all required variables are present and non-empty", () => {
    const env = new Map([
      ["PORT", "3000"],
      ["DATABASE_URL", "postgres://localhost/app"],
      ["JWT_SECRET", "secret"],
    ]);

    expect(validator.validate(env)).toEqual([]);
  });

  it("should reject missing required variables", () => {
    const env = new Map([
      ["PORT", "3000"],
      ["DATABASE_URL", "postgres://localhost/app"],
    ]);

    const result = validator.validate(env);

    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe("REQUIRED");
    expect(result[0]?.key).toBe("JWT_SECRET");
  });

  it("should reject empty required variables", () => {
    const env = new Map([
      ["PORT", "3000"],
      ["DATABASE_URL", ""],
      ["JWT_SECRET", "secret"],
    ]);

    const result = validator.validate(env);

    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe("REQUIRED");
    expect(result[0]?.key).toBe("DATABASE_URL");
  });

  it("should reject whitespace-only required variables", () => {
    const env = new Map([
      ["PORT", "3000"],
      ["DATABASE_URL", "   "],
      ["JWT_SECRET", "secret"],
    ]);

    const result = validator.validate(env);

    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe("REQUIRED");
    expect(result[0]?.key).toBe("DATABASE_URL");
  });

  it("should not expose secret values in validation results", () => {
    const env = new Map([
      ["API_KEY", "super-secret-key-12345"],
      ["SECRET", "my-password-abc"],
    ]);

    const validator = new RequiredValidator(["API_KEY", "SECRET"]);
    const result = validator.validate(env);

    const resultString = JSON.stringify(result);
    expect(resultString).not.toContain("super-secret-key-12345");
    expect(resultString).not.toContain("my-password-abc");
  });
});
