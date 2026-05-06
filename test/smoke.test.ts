import { afterEach, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import type { TextContent } from "@modelcontextprotocol/sdk/types.js";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

test("stdio server lists tools and reports unauthenticated status", async () => {
  const tempDir = await mkdtemp(join(tmpdir(), "schwab-mcp-test-"));
  tempDirs.push(tempDir);

  const transport = new StdioClientTransport({
    command: "bun",
    args: ["run", "src/index.ts"],
    env: {
      SCHWAB_TOKEN_PATH: join(tempDir, "tokens.json"),
    },
  });

  const client = new Client({
    name: "schwab-mcp-smoke-test",
    version: "0.1.0",
  });

  await client.connect(transport);
  try {
    const tools = await client.listTools();
    expect(tools.tools.map((tool) => tool.name)).toContain("schwab_auth_status");
    expect(tools.tools.map((tool) => tool.name)).toContain("schwab_get_quotes");

    const result = await client.callTool({
      name: "schwab_auth_status",
      arguments: {},
    });
    const content = result.content as TextContent[];
    const text = content[0]?.type === "text" ? content[0].text : "";
    expect(text).toContain('"authenticated": false');
    expect(text).toContain('"needsReauthorization": true');
  } finally {
    await client.close();
  }
});
