import { readFile } from "node:fs/promises";

export interface EnvFile {
  path: string;
  content: string;
}

export async function readEnvFile(path: string): Promise<EnvFile> {
  try {
    const content = await readFile(path, "utf-8");

    return {
      path,
      content,
    };
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      throw new Error(`Environment file not found: ${path}`);
    }

    throw new Error(`Failed to read environment file: ${path}`);
  }
}