import { describe, it, expect } from "vitest";
import { NumberValidator } from "../src/validators/number-validator.js";

describe("NumberValidator", () => {
  const validator = new NumberValidator([
    {
      key: "PORT",
      integer: true,
      min: 1,
      max: 65535,
    },
  ]);

  it("should accept a valid port", () => {
    const env = new Map([["PORT", "3000"]]);

    expect(validator.validate(env)).toEqual([]);
  });

  it("should reject non-numeric values", () => {
    const env = new Map([["PORT", "abc"]]);

    expect(validator.validate(env)).toHaveLength(1);
    expect(validator.validate(env)[0]?.code).toBe("INVALID_NUMBER");
  });

  it("should reject decimal values when integer is required", () => {
    const env = new Map([["PORT", "3000.5"]]);

    expect(validator.validate(env)[0]?.code).toBe("INVALID_INTEGER");
  });

  it("should reject values outside the allowed range", () => {
    const env = new Map([["PORT", "70000"]]);

    expect(validator.validate(env)[0]?.code).toBe("NUMBER_TOO_LARGE");
  });

  it("should skip missing and empty values", () => {
    const env = new Map([
      ["PORT", ""],
    ]);

    expect(validator.validate(env)).toEqual([]);
  });
});