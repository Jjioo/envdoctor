import type { EnvVariables } from "./parser.js";

export interface EnvComparisonResult {
  missing: string[];
  extra: string[];
  matched: string[];
}

export function compareEnv(
  example: EnvVariables,
  actual: EnvVariables,
): EnvComparisonResult {
  const exampleKeys = new Set(example.keys());
  const actualKeys = new Set(actual.keys());

  const missing = [...exampleKeys].filter(
    (key) => !actualKeys.has(key),
  );

  const extra = [...actualKeys].filter(
    (key) => !exampleKeys.has(key),
  );

  const matched = [...exampleKeys].filter(
    (key) => actualKeys.has(key),
  );

  return {
    missing,
    extra,
    matched,
  };
}