import dotenv from "dotenv";

export type EnvVariables = Map<string, string>;

export function parseEnv(content: string): EnvVariables {
  const parsed = dotenv.parse(content);

  return new Map(Object.entries(parsed));
}