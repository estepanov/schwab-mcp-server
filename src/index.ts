#!/usr/bin/env bun
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { SchwabAuth } from "./auth/schwabAuth.js";
import { loadConfig } from "./config.js";
import { SchwabHttpClient } from "./schwab/httpClient.js";
import { MarketDataClient } from "./schwab/marketDataClient.js";
import { TraderClient } from "./schwab/traderClient.js";
import { registerAuthTools } from "./tools/authTools.js";
import { registerMarketDataTools } from "./tools/marketDataTools.js";
import { registerTraderTools } from "./tools/traderTools.js";

export function createSchwabMcpServer(): McpServer {
  const config = loadConfig({ requireCredentials: false });
  const auth = new SchwabAuth(config);
  const http = new SchwabHttpClient(config, auth);

  const server = new McpServer({
    name: "schwab-mcp-server",
    version: "0.1.0",
  });

  registerAuthTools(server, auth);
  registerMarketDataTools(server, new MarketDataClient(http));
  registerTraderTools(server, new TraderClient(http));

  return server;
}

async function main(): Promise<void> {
  const server = createSchwabMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Schwab MCP server running on stdio");
}

if (import.meta.main) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
