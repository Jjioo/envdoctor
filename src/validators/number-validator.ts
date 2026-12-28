import type { EnvVariables } from "../core/parser.js";
import type {
  EnvValidator,
  ValidationIssue,
} from "./validator.js";

export interface NumberRule {
  key: string;
  integer?: boolean;
  min?: number;
  max?: number;
}

export class NumberValidator implements EnvValidator {
  name = "number";

  constructor(private rules: NumberRule[]) {}

  validate(env: EnvVariables): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (const rule of this.rules) {
      const value = env.get(rule.key);

      if (value === undefined || value.trim() === "") {
        continue;
      }

      const number = Number(value);

      if (!Number.isFinite(number)) {
        issues.push({
          key: rule.key,
          code: "INVALID_NUMBER",
          message: `${rule.key} must be a valid number`,
        });

        continue;
      }

      if (rule.integer && !Number.isInteger(number)) {
        issues.push({
          key: rule.key,
          code: "INVALID_INTEGER",
          message: `${rule.key} must be an integer`,
        });
      }

      if (rule.min !== undefined && number < rule.min) {
        issues.push({
          key: rule.key,
          code: "NUMBER_TOO_SMALL",
          message: `${rule.key} must be at least ${rule.min}`,
        });
      }

      if (rule.max !== undefined && number > rule.max) {
        issues.push({
          key: rule.key,
          code: "NUMBER_TOO_LARGE",
          message: `${rule.key} must be at most ${rule.max}`,
        });
      }
    }

    return issues;
  }
}