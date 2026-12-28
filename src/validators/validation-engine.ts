import type { EnvVariables } from "../core/parser.js";
import type {
  EnvValidator,
  ValidationIssue,
} from "./validator.js";

export class ValidationEngine {
  private validators: EnvValidator[] = [];

  register(validator: EnvValidator): void {
    this.validators.push(validator);
  }

  validate(env: EnvVariables): ValidationIssue[] {
    return this.validators.flatMap((validator) =>
      validator.validate(env),
    );
  }
}