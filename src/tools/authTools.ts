import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { SchwabAuth } from "../auth/schwabAuth.js";
import type { AuthLoginResult, AuthStatus, AuthUrlResult } from "../schwab/types/auth.js";
import { errorToolResult, jsonToolResult } from "./toolResult.js";

export function registerAuthTools(server: McpServer, auth: SchwabAuth): void {
  server.registerTool(
    "schwab_auth_url",
    {
      title: "Schwab OAuth URL",
      description: "Create the Schwab OAuth authorization URL for this app.",
      inputSchema: {},
    },
    async () => jsonToolResult<AuthUrlResult>(auth.createAuthorizationUrl()),
  );

  server.registerTool(
    "schwab_auth_login",
    {
      title: "Schwab OAuth Login",
      description:
        "Open Schwab OAuth in a browser, wait for the localhost callback, and save tokens locally.",
      inputSchema: {
        timeoutSeconds: z.number().int().positive().max(600).optional(),
        openBrowser: z.boolean().optional(),
      },
    },
    async ({ timeoutSeconds, openBrowser }) => {
      try {
        const result = await auth.login({
          timeoutMs: (timeoutSeconds ?? 120) * 1000,
          openBrowser,
        });
        return jsonToolResult<AuthLoginResult>(result);
      } catch (error) {
        return errorToolResult(error);
      }
    },
  );

  server.registerTool(
    "schwab_auth_status",
    {
      title: "Schwab Auth Status",
      description: "Show whether Schwab OAuth credentials and local tokens are available.",
      inputSchema: {},
    },
    async () => jsonToolResult<AuthStatus>(await auth.status()),
  );

  server.registerTool(
    "schwab_auth_logout",
    {
      title: "Schwab Auth Logout",
      description: "Delete the local Schwab OAuth token file.",
      inputSchema: {},
    },
    async () => jsonToolResult<AuthStatus>(await auth.logout()),
  );
}
