import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { mkdtempSync, writeFileSync, rmSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";

describe("EnvDoctor CLI", () => {
  it("should return exit code 1 when variables are missing", () => {
    const directory = mkdtempSync(join(tmpdir(), "envdoctor-"));

    try {
      writeFileSync(
        join(directory, ".env.example"),
        "PORT=3000\nJWT_SECRET=",
      );

      writeFileSync(
        join(directory, ".env"),
        "PORT=5000",
      );

      const result = spawnSync(
        process.execPath,
        [
          join(process.cwd(), "node_modules/tsx/dist/cli.mjs"),
          join(process.cwd(), "src/cli/index.ts"),
          "check",
          "--env",
          join(directory, ".env"),
          "--example",
          join(directory, ".env.example"),
        ],
        { encoding: "utf-8" },
      );

      expect(result.status).toBe(1);
      expect(result.stdout).toContain("JWT_SECRET");
      expect(result.stdout).toContain("Validation issues: 0");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("should not expose secret values in CLI output", () => {
    const directory = mkdtempSync(join(tmpdir(), "envdoctor-"));

    try {
      writeFileSync(
        join(directory, ".env.example"),
        "API_KEY=\nSECRET=",
      );

      writeFileSync(
        join(directory, ".env"),
        "API_KEY=super-secret-key-12345\nSECRET=my-password-abc",
      );

      const result = spawnSync(
        process.execPath,
        [
          join(process.cwd(), "node_modules/tsx/dist/cli.mjs"),
          join(process.cwd(), "src/cli/index.ts"),
          "check",
          "--env",
          join(directory, ".env"),
          "--example",
          join(directory, ".env.example"),
        ],
        { encoding: "utf-8" },
      );

      expect(result.stdout).not.toContain("super-secret-key-12345");
      expect(result.stdout).not.toContain("my-password-abc");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("should create configuration file with init command", () => {
    const directory = mkdtempSync(join(tmpdir(), "envdoctor-"));

    try {
      const result = spawnSync(
        process.execPath,
        [
          join(process.cwd(), "node_modules/tsx/dist/cli.mjs"),
          join(process.cwd(), "src/cli/index.ts"),
          "init",
        ],
        { encoding: "utf-8", cwd: directory },
      );

      expect(result.status).toBe(0);
      expect(result.stdout).toContain("Configuration file created at .envdoctor.json");

      const configPath = join(directory, ".envdoctor.json");
      expect(existsSync(configPath)).toBe(true);

      const configContent = readFileSync(configPath, "utf-8");
      const config = JSON.parse(configContent);

      expect(config.required).toContain("API_KEY");
      expect(config.required).toContain("DATABASE_URL");
      expect(config.number).toBeDefined();
      expect(config.number.PORT).toBeDefined();
      expect(config.url).toContain("DATABASE_URL");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("should not overwrite existing configuration file", () => {
    const directory = mkdtempSync(join(tmpdir(), "envdoctor-"));

    try {
      const configPath = join(directory, ".envdoctor.json");
      writeFileSync(configPath, '{"custom": "config"}');

      const result = spawnSync(
        process.execPath,
        [
          join(process.cwd(), "node_modules/tsx/dist/cli.mjs"),
          join(process.cwd(), "src/cli/index.ts"),
          "init",
        ],
        { encoding: "utf-8", cwd: directory },
      );

      expect(result.status).toBe(1);
      expect(result.stderr).toContain("Configuration file already exists");

      const configContent = readFileSync(configPath, "utf-8");
      expect(configContent).toBe('{"custom": "config"}');
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("should load and use configuration file automatically", () => {
    const directory = mkdtempSync(join(tmpdir(), "envdoctor-"));

    try {
      writeFileSync(
        join(directory, ".env.example"),
        "PORT=\nDATABASE_URL=\nAPI_KEY=",
      );

      writeFileSync(
        join(directory, ".env"),
        "PORT=abc\nDATABASE_URL=invalid-url",
      );

      writeFileSync(
        join(directory, ".envdoctor.json"),
        JSON.stringify({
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

      const result = spawnSync(
        process.execPath,
        [
          join(process.cwd(), "node_modules/tsx/dist/cli.mjs"),
          join(process.cwd(), "src/cli/index.ts"),
          "check",
          "--env",
          join(directory, ".env"),
          "--example",
          join(directory, ".env.example"),
        ],
        { encoding: "utf-8", cwd: directory },
      );

      expect(result.stdout).toContain("Validation issues: 2");
      expect(result.stdout).toContain("INVALID_NUMBER");
      expect(result.stdout).toContain("INVALID_URL");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("should load configuration from explicit path", () => {
    const directory = mkdtempSync(join(tmpdir(), "envdoctor-"));

    try {
      writeFileSync(
        join(directory, ".env.example"),
        "PORT=\nDATABASE_URL=",
      );

      writeFileSync(
        join(directory, ".env"),
        "PORT=abc\nDATABASE_URL=invalid-url",
      );

      const configPath = join(directory, "custom-config.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          number: {
            PORT: {
              integer: true,
              min: 1,
              max: 65535,
            },
          },
        }),
      );

      const result = spawnSync(
        process.execPath,
        [
          join(process.cwd(), "node_modules/tsx/dist/cli.mjs"),
          join(process.cwd(), "src/cli/index.ts"),
          "check",
          "--env",
          join(directory, ".env"),
          "--example",
          join(directory, ".env.example"),
          "--config",
          configPath,
        ],
        { encoding: "utf-8", cwd: directory },
      );

      expect(result.stdout).toContain("Validation issues: 1");
      expect(result.stdout).toContain("INVALID_NUMBER");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("should error when explicit config path does not exist", () => {
    const directory = mkdtempSync(join(tmpdir(), "envdoctor-"));

    try {
      writeFileSync(
        join(directory, ".env.example"),
        "PORT=\nDATABASE_URL=",
      );

      writeFileSync(
        join(directory, ".env"),
        "PORT=3000\nDATABASE_URL=https://example.com",
      );

      const configPath = join(directory, "nonexistent-config.json");

      const result = spawnSync(
        process.execPath,
        [
          join(process.cwd(), "node_modules/tsx/dist/cli.mjs"),
          join(process.cwd(), "src/cli/index.ts"),
          "check",
          "--env",
          join(directory, ".env"),
          "--example",
          join(directory, ".env.example"),
          "--config",
          configPath,
        ],
        { encoding: "utf-8", cwd: directory },
      );

      expect(result.status).toBe(1);
      expect(result.stderr).toContain("Failed to load config");
      expect(result.stderr).toContain("Configuration file not found");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("should error when config file is invalid", () => {
    const directory = mkdtempSync(join(tmpdir(), "envdoctor-"));

    try {
      writeFileSync(
        join(directory, ".env.example"),
        "PORT=\nDATABASE_URL=",
      );

      writeFileSync(
        join(directory, ".env"),
        "PORT=3000\nDATABASE_URL=https://example.com",
      );

      writeFileSync(
        join(directory, ".envdoctor.json"),
        "{ invalid json }",
      );

      const result = spawnSync(
        process.execPath,
        [
          join(process.cwd(), "node_modules/tsx/dist/cli.mjs"),
          join(process.cwd(), "src/cli/index.ts"),
          "check",
          "--env",
          join(directory, ".env"),
          "--example",
          join(directory, ".env.example"),
        ],
        { encoding: "utf-8", cwd: directory },
      );

      expect(result.status).toBe(1);
      expect(result.stderr).toContain("Failed to load config");
      expect(result.stderr).toContain("Invalid JSON");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});