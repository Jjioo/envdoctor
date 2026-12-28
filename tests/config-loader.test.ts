import { describe, it, expect } from "vitest";
import { writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadConfig } from "../src/core/config-loader.js";

describe("config-loader", () => {
  it("should load a valid configuration", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(
        configPath,
        JSON.stringify({
          required: ["API_KEY", "DATABASE_URL"],
          number: {
            PORT: {
              integer: true,
              min: 1,
              max: 65535,
            },
          },
          url: ["DATABASE_URL"],
        }),
      );

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(false);
      if (!("message" in result)) {
        expect(result.required).toEqual(["API_KEY", "DATABASE_URL"]);
        expect(result.number).toEqual({
          PORT: {
            integer: true,
            min: 1,
            max: 65535,
          },
        });
        expect(result.url).toEqual(["DATABASE_URL"]);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should load an empty configuration", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, "{}");

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(false);
      if (!("message" in result)) {
        expect(result.required).toBeUndefined();
        expect(result.number).toBeUndefined();
        expect(result.url).toBeUndefined();
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for missing file", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("Configuration file not found");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid JSON", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, "{ invalid json }");

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toContain("Invalid JSON");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for non-object configuration", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, '"not an object"');

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("Configuration must be an object");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid required field (not array)", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, JSON.stringify({ required: "not an array" }));

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("required must be an array");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid required field (non-string element)", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, JSON.stringify({ required: [123] }));

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("required[0] must be a string");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid number field (not object)", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, JSON.stringify({ number: "not an object" }));

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("number must be an object");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid number rule (not object)", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, JSON.stringify({ number: { PORT: "invalid" } }));

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("number.PORT must be an object");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid integer field", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(
        configPath,
        JSON.stringify({ number: { PORT: { integer: "not a boolean" } } }),
      );

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("number.PORT.integer must be a boolean");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid min field", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(
        configPath,
        JSON.stringify({ number: { PORT: { min: "not a number" } } }),
      );

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("number.PORT.min must be a number");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid max field", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(
        configPath,
        JSON.stringify({ number: { PORT: { max: "not a number" } } }),
      );

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("number.PORT.max must be a number");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error when min > max", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(
        configPath,
        JSON.stringify({ number: { PORT: { min: 100, max: 50 } } }),
      );

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("number.PORT.min must be less than or equal to max");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid url field (not array)", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, JSON.stringify({ url: "not an array" }));

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("url must be an array");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("should return error for invalid url field (non-string element)", async () => {
    const directory = await mkdtemp(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");

      await writeFile(configPath, JSON.stringify({ url: [123] }));

      const result = await loadConfig(configPath);

      expect("message" in result).toBe(true);
      if ("message" in result) {
        expect(result.message).toBe("url[0] must be a string");
        expect(result.path).toBe(configPath);
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
