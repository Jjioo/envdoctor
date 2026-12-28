import { describe, it, expect } from "vitest";
import { checkEnv } from "../src/core/checker.js";
import { NumberValidator } from "../src/validators/number-validator.js";
import { UrlValidator } from "../src/validators/url-validator.js";
import { RequiredValidator } from "../src/validators/required-validator.js";

describe("checkEnv", () => {
  it("should detect missing and extra variables", () => {
    const example = `
      PORT=3000
      DATABASE_URL=
      JWT_SECRET=
    `;

    const actual = `
      PORT=5000
      DATABASE_URL=postgres://localhost/app
      DEBUG=true
    `;

    const result = checkEnv(example, actual);

    expect(result).toEqual({
      missing: ["JWT_SECRET"],
      extra: ["DEBUG"],
      matched: ["PORT", "DATABASE_URL"],
      validationIssues: [],
    });
  });

  it("should validate variables with validators", () => {
    const example = `
      PORT=
      DATABASE_URL=
    `;

    const actual = `
      PORT=abc
      DATABASE_URL=invalid-url
    `;

    const result = checkEnv(example, actual, [
      new NumberValidator([
        { key: "PORT", integer: true, min: 1, max: 65535 },
      ]),
      new UrlValidator(["DATABASE_URL"]),
    ]);

    expect(result.matched).toEqual(["PORT", "DATABASE_URL"]);
    expect(result.validationIssues).toHaveLength(2);
    expect(result.validationIssues.map((issue) => issue.code)).toEqual([
      "INVALID_NUMBER",
      "INVALID_URL",
    ]);
  });

  it("should not expose secret values in validation results", () => {
    const example = `
      API_KEY=
      SECRET=
    `;

    const actual = `
      API_KEY=super-secret-key-12345
      SECRET=my-password-abc
    `;

    const result = checkEnv(example, actual);

    const resultString = JSON.stringify(result);
    expect(resultString).not.toContain("super-secret-key-12345");
    expect(resultString).not.toContain("my-password-abc");
  });

  it("should work with RequiredValidator", () => {
    const example = `
      PORT=
      DATABASE_URL=
      JWT_SECRET=
    `;

    const actual = `
      PORT=3000
      DATABASE_URL=
    `;

    const result = checkEnv(example, actual, [
      new RequiredValidator(["PORT", "DATABASE_URL", "JWT_SECRET"]),
    ]);

    expect(result.validationIssues).toHaveLength(2);
    expect(result.validationIssues.map((issue) => issue.code)).toEqual([
      "REQUIRED",
      "REQUIRED",
    ]);
  });
});