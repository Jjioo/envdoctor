import { describe, it, expect } from "vitest";
import { checkEnvFiles } from "../src/core/checker.js";
import { NumberValidator } from "../src/validators/number-validator.js";
import { UrlValidator } from "../src/validators/url-validator.js";

import {
  writeFile,
  mkdtemp,
  rm,
} from "node:fs/promises";

import { tmpdir } from "node:os";
import { join } from "node:path";

describe("Checker with Validation Engine", () => {
  it("should compare variables and validate their values", async () => {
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

      expect(
        result.validationIssues.map((issue) => issue.code),
      ).toEqual(["INVALID_NUMBER", "INVALID_URL"]);

      expect(JSON.stringify(result)).not.toContain("invalid-url");
      expect(JSON.stringify(result)).not.toContain("abc");
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});