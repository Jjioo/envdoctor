import { describe, it, expect } from "vitest";
import { checkEnvFiles } from "../src/core/checker.js";
import { writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NumberValidator } from "../src/validators/number-validator.js";
import { UrlValidator } from "../src/validators/url-validator.js";
import { RequiredValidator } from "../src/validators/required-validator.js";

describe("checkEnvFiles", () => {
  it("should compare two environment files", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const examplePath = join(directory, ".env.example");
      const actualPath = join(directory, ".env");

      await writeFile(
        examplePath,
        "PORT=3000\nDATABASE_URL=\nJWT_SECRET=",
      );

      await writeFile(
        actualPath,
        "PORT=5000\nDATABASE_URL=postgres://localhost/app\nDEBUG=true",
      );

      const result = await checkEnvFiles(examplePath, actualPath);

      expect(result).toEqual({
        missing: ["JWT_SECRET"],
        extra: ["DEBUG"],
        matched: ["PORT", "DATABASE_URL"],
        validationIssues: [],
      });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should validate variables with validators", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const examplePath = join(directory, ".env.example");
      const actualPath = join(directory, ".env");

      await writeFile(
        examplePath,
        "PORT=\nDATABASE_URL=\nJWT_SECRET=",
      );

      await writeFile(
        actualPath,
        "PORT=abc\nDATABASE_URL=invalid-url\nDEBUG=true",
      );

      const result = await checkEnvFiles(
        examplePath,
        actualPath,
        [
          new NumberValidator([
            { key: "PORT", integer: true, min: 1, max: 65535 },
          ]),
          new UrlValidator(["DATABASE_URL"]),
        ],
      );

      expect(result.missing).toEqual(["JWT_SECRET"]);
      expect(result.extra).toEqual(["DEBUG"]);
      expect(result.validationIssues).toHaveLength(2);
      expect(result.validationIssues.map((issue) => issue.code)).toEqual([
        "INVALID_NUMBER",
        "INVALID_URL",
      ]);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should not expose secret values in validation results", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const examplePath = join(directory, ".env.example");
      const actualPath = join(directory, ".env");

      await writeFile(
        examplePath,
        "API_KEY=\nSECRET=",
      );

      await writeFile(
        actualPath,
        "API_KEY=super-secret-key-12345\nSECRET=my-password-abc",
      );

      const result = await checkEnvFiles(examplePath, actualPath);

      const resultString = JSON.stringify(result);
      expect(resultString).not.toContain("super-secret-key-12345");
      expect(resultString).not.toContain("my-password-abc");
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should work with RequiredValidator", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const examplePath = join(directory, ".env.example");
      const actualPath = join(directory, ".env");

      await writeFile(
        examplePath,
        "PORT=\nDATABASE_URL=\nJWT_SECRET=",
      );

      await writeFile(
        actualPath,
        "PORT=3000\nDATABASE_URL=",
      );

      const result = await checkEnvFiles(
        examplePath,
        actualPath,
        [new RequiredValidator(["PORT", "DATABASE_URL", "JWT_SECRET"])],
      );

      expect(result.validationIssues).toHaveLength(2);
      expect(result.validationIssues.map((issue) => issue.code)).toEqual([
        "REQUIRED",
        "REQUIRED",
      ]);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});