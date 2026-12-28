import type { EnvVariables } from "../core/parser.js";
import type {
  EnvValidator,
  ValidationIssue,
} from "./validator.js";

export class RequiredValidator implements EnvValidator {
  name = "required";

  constructor(private requiredKeys: string[]) {}

  validate(env: EnvVariables): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    for (const key of this.requiredKeys) {
      const value = env.get(key);

      if (value === undefined || value.trim() === "") {
        issues.push({
          key,
          code: "REQUIRED",
          message: `${key} is required`,
        });
      }
    }

    return issues;
  }
}