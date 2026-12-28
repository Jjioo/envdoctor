import { describe, it, expect } from "vitest";
import { readEnvFile } from "../src/core/file-reader.js";
import { writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("readEnvFile", () => {
  it("should read an environment file", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const filePath = join(directory, ".env");

      await writeFile(filePath, "PORT=3000");

      const result = await readEnvFile(filePath);

      expect(result).toEqual({
        path: filePath,
        content: "PORT=3000",
      });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should throw when the file does not exist", async () => {
    await expect(
      readEnvFile("non-existent.env"),
    ).rejects.toThrow("Environment file not found");
  });
});