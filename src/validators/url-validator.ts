import type { EnvVariables } from "../core/parser.js";
import type {
  EnvValidator,
  ValidationIssue,
} from "./validator.js";

export class UrlValidator implements EnvValidator {
  name = "url";

  constructor(private keys: string[]) {}

  validate(env: EnvVariables): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (const key of this.keys) {
      const value = env.get(key);

      if (value === undefined || value.trim() === "") {
        continue;
      }

      try {
        const url = new URL(value);

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        issues.push({
          key,
          code: "INVALID_URL",
          message: `${key} must be a valid HTTP or HTTPS URL`,
        });
      }
    }

    return issues;
  }
}