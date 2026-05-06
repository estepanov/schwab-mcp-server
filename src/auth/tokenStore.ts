import { mkdir, readFile, rm, writeFile, chmod } from "node:fs/promises";
import { dirname } from "node:path";

import type { StoredSchwabTokenSet } from "../schwab/types/auth.js";

export class TokenStore {
  constructor(private readonly tokenPath: string) {}

  get path(): string {
    return this.tokenPath;
  }

  async read(): Promise<StoredSchwabTokenSet | null> {
    try {
      const raw = await readFile(this.tokenPath, "utf8");
      return JSON.parse(raw) as StoredSchwabTokenSet;
    } catch (error) {
      if (isNodeError(error) && error.code === "ENOENT") {
        return null;
      }
      throw error;
    }
  }

  async write(tokens: StoredSchwabTokenSet): Promise<void> {
    await mkdir(dirname(this.tokenPath), { recursive: true });
    await writeFile(this.tokenPath, `${JSON.stringify(tokens, null, 2)}\n`, {
      mode: 0o600,
    });
    await chmod(this.tokenPath, 0o600).catch(() => undefined);
  }

  async clear(): Promise<void> {
    await rm(this.tokenPath, { force: true });
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
