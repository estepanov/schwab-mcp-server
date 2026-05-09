import { afterEach, expect, test } from "bun:test";
import { homedir } from "node:os";
import { join } from "node:path";

import { loadConfig } from "../src/config.js";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

test("blank optional token path falls back to the default token file", () => {
  process.env.SCHWAB_TOKEN_PATH = "";

  const config = loadConfig({ requireCredentials: false });

  expect(config.tokenPath).toBe(
    join(homedir(), ".schwab-mcp-server", "tokens.json"),
  );
});
