import { readFile } from "node:fs/promises";

export interface EnvDoctorConfig {
  required?: string[];
  number?: Record<string, NumberRule>;
  url?: string[];
}

export interface NumberRule {
  integer?: boolean;
  min?: number;
  max?: number;
}

export interface ConfigLoadError {
  message: string;
  path: string;
}

export async function loadConfig(
  path: string,
): Promise<EnvDoctorConfig | ConfigLoadError> {
  try {
    const content = await readFile(path, "utf-8");
    const parsed = JSON.parse(content);

    const error = validateConfig(parsed);
    if (error) {
      return { message: error, path };
    }

    return parsed as EnvDoctorConfig;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return { message: "Configuration file not found", path };
    }

    if (error instanceof SyntaxError) {
      return { message: `Invalid JSON: ${error.message}`, path };
    }

    return { message: "Failed to read configuration file", path };
  }
}

function validateConfig(config: unknown): string | null {
  if (config === null || typeof config !== "object") {
    return "Configuration must be an object";
  }

  const obj = config as Record<string, unknown>;

  if (obj.required !== undefined) {
    const error = validateStringArray(obj.required, "required");
    if (error) return error;
  }

  if (obj.number !== undefined) {
    const error = validateNumberRules(obj.number, "number");
    if (error) return error;
  }

  if (obj.url !== undefined) {
    const error = validateStringArray(obj.url, "url");
    if (error) return error;
  }

  return null;
}

function validateStringArray(
  value: unknown,
  field: string,
): string | null {
  if (!Array.isArray(value)) {
    return `${field} must be an array`;
  }

  for (let i = 0; i < value.length; i++) {
    if (typeof value[i] !== "string") {
      return `${field}[${i}] must be a string`;
    }
  }

  return null;
}

function validateNumberRules(
  value: unknown,
  field: string,
): string | null {
  if (value === null || typeof value !== "object") {
    return `${field} must be an object`;
  }

  const obj = value as Record<string, unknown>;

  for (const [key, rule] of Object.entries(obj)) {
    if (rule === null || typeof rule !== "object") {
      return `${field}.${key} must be an object`;
    }

    const ruleObj = rule as Record<string, unknown>;

    if (ruleObj.integer !== undefined && typeof ruleObj.integer !== "boolean") {
      return `${field}.${key}.integer must be a boolean`;
    }

    if (ruleObj.min !== undefined && typeof ruleObj.min !== "number") {
      return `${field}.${key}.min must be a number`;
    }

    if (ruleObj.max !== undefined && typeof ruleObj.max !== "number") {
      return `${field}.${key}.max must be a number`;
    }

    if (
      ruleObj.min !== undefined &&
      ruleObj.max !== undefined &&
      ruleObj.min > ruleObj.max
    ) {
      return `${field}.${key}.min must be less than or equal to max`;
    }
  }

  return null;
}
