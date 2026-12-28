import { describe, it, expect } from "vitest";
import { ValidationEngine } from "../src/validators/validation-engine.js";
import { RequiredValidator } from "../src/validators/required-validator.js";

describe("ValidationEngine", () => {
  it("should detect missing and empty required variables", () => {
    const env = new Map([
      ["PORT", "3000"],
      ["DATABASE_URL", ""],
    ]);

    const engine = new ValidationEngine();

    engine.register(
      new RequiredValidator(["PORT", "DATABASE_URL", "JWT_SECRET"]),
    );

    const result = engine.validate(env);

    expect(result).toEqual([
      {
        key: "DATABASE_URL",
        code: "REQUIRED",
        message: "DATABASE_URL is required",
      },
      {
        key: "JWT_SECRET",
        code: "REQUIRED",
        message: "JWT_SECRET is required",
      },
    ]);
  });
});