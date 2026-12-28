import { parseEnv } from "./parser.js";
import { compareEnv } from "./comparator.js";
import { readEnvFile } from "./file-reader.js";
import { ValidationEngine } from "../validators/validation-engine.js";
import type { EnvValidator } from "../validators/validator.js";

export function checkEnv(
  exampleContent: string,
  actualContent: string,
  validators: EnvValidator[] = [],
) {
  const example = parseEnv(exampleContent);
  const actual = parseEnv(actualContent);

  const comparison = compareEnv(example, actual);

  const engine = new ValidationEngine();

  for (const validator of validators) {
    engine.register(validator);
  }

  const validationIssues = engine.validate(actual);

  return {
    ...comparison,
    validationIssues,
  };
}

export async function checkEnvFiles(
  examplePath: string,
  actualPath: string,
  validators: EnvValidator[] = [],
) {
  const [exampleFile, actualFile] = await Promise.all([
    readEnvFile(examplePath),
    readEnvFile(actualPath),
  ]);

  return checkEnv(exampleFile.content, actualFile.content, validators);
}