import type { EnvValidator } from "../validators/validator.js";
import { RequiredValidator } from "../validators/required-validator.js";
import { NumberValidator, type NumberRule as ValidatorNumberRule } from "../validators/number-validator.js";
import { UrlValidator } from "../validators/url-validator.js";
import type {
  EnvDoctorConfig,
  NumberRule,
} from "./config-loader.js";

export function configToValidators(
  config: EnvDoctorConfig,
): EnvValidator[] {
  const validators: EnvValidator[] = [];

  if (config.required && config.required.length > 0) {
    validators.push(new RequiredValidator(config.required));
  }

  if (config.number) {
    const numberRules: ValidatorNumberRule[] = [];

    for (const [key, rule] of Object.entries(config.number)) {
      const numberRule: ValidatorNumberRule = { key };

      if (rule.integer !== undefined) {
        numberRule.integer = rule.integer;
      }

      if (rule.min !== undefined) {
        numberRule.min = rule.min;
      }

      if (rule.max !== undefined) {
        numberRule.max = rule.max;
      }

      numberRules.push(numberRule);
    }

    if (numberRules.length > 0) {
      validators.push(new NumberValidator(numberRules));
    }
  }

  if (config.url && config.url.length > 0) {
    validators.push(new UrlValidator(config.url));
  }

  return validators;
}
