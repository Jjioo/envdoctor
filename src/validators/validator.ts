import type { EnvVariables } from "../core/parser.js";

export interface ValidationIssue {
  key: string;
  message: string;
  code: string;
}

export interface EnvValidator {
  name: string;

  validate(env: EnvVariables): ValidationIssue[];
}