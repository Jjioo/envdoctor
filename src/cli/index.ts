#!/usr/bin/env node

import { Command } from "commander";
import { checkEnvFiles } from "../core/checker.js";
import { loadConfig } from "../core/config-loader.js";
import { configToValidators } from "../core/config-to-validators.js";
import type { EnvValidator } from "../validators/validator.js";
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const program = new Command();

program
  .name("envdoctor")
  .description("Validate environment files and detect configuration issues")
  .version("0.1.0");

program
  .command("check")
  .description("Compare environment files")
  .option("--env <path>", "Environment file path", ".env")
  .option("--example <path>", "Example environment file path", ".env.example")
  .option("--config <path>", "Configuration file path")
  .action(async (options) => {
    try {
      let validators: EnvValidator[] = [];

      if (options.config) {
        const configResult = await loadConfig(options.config);

        if ("message" in configResult) {
          console.error(
            `EnvDoctor: Failed to load config: ${configResult.message}`,
          );
          process.exitCode = 1;
          return;
        }

        validators = configToValidators(configResult);
      } else {
        const defaultConfigPath = join(process.cwd(), ".envdoctor.json");
        if (existsSync(defaultConfigPath)) {
          const configResult = await loadConfig(defaultConfigPath);

          if ("message" in configResult) {
            console.error(
              `EnvDoctor: Failed to load config: ${configResult.message}`,
            );
            process.exitCode = 1;
            return;
          }

          validators = configToValidators(configResult);
        }
      }

      const result = await checkEnvFiles(
        options.example,
        options.env,
        validators,
      );

      console.log("\nEnvDoctor Report\n");

      console.log(`Missing variables: ${result.missing.length}`);
      for (const key of result.missing) {
        console.log(`  - ${key}`);
      }

      console.log(`\nExtra variables: ${result.extra.length}`);
      for (const key of result.extra) {
        console.log(`  - ${key}`);
      }

      console.log(`\nMatched variables: ${result.matched.length}`);
      for (const key of result.matched) {
        console.log(`  - ${key}`);
      }

      console.log(`\nValidation issues: ${result.validationIssues.length}`);
      for (const issue of result.validationIssues) {
        console.log(`  - ${issue.key}: ${issue.message} (${issue.code})`);
      }

      // Exit code
      const hasIssues =
        result.missing.length > 0 || result.validationIssues.length > 0;
      process.exitCode = hasIssues ? 1 : 0;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";

      console.error(`EnvDoctor: ${message}`);
      process.exitCode = 1;
    }
  });

program
  .command("init")
  .description("Initialize a new configuration file")
  .action(async () => {
    const configPath = join(process.cwd(), ".envdoctor.json");

    if (existsSync(configPath)) {
      console.error("EnvDoctor: Configuration file already exists");
      process.exitCode = 1;
      return;
    }

    const sampleConfig = {
      required: ["API_KEY", "DATABASE_URL"],
      number: {
        PORT: {
          integer: true,
          min: 1,
          max: 65535,
        },
      },
      url: ["DATABASE_URL", "API_URL"],
    };

    await writeFile(
      configPath,
      JSON.stringify(sampleConfig, null, 2),
      "utf-8",
    );

    console.log("EnvDoctor: Configuration file created at .envdoctor.json");
  });


program.parseAsync(process.argv);