import { homedir } from "node:os";
import { join } from "node:path";

export interface SchwabConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  callbackBindHost?: string;
  callbackBindPort?: number;
  tokenPath: string;
  authorizationUrl: string;
  tokenUrl: string;
  marketDataBaseUrl: string;
  traderBaseUrl: string;
}

const DEFAULT_AUTHORIZATION_URL = "https://api.schwabapi.com/v1/oauth/authorize";
const DEFAULT_TOKEN_URL = "https://api.schwabapi.com/v1/oauth/token";
const DEFAULT_MARKET_DATA_BASE_URL = "https://api.schwabapi.com/marketdata/v1";
const DEFAULT_TRADER_BASE_URL = "https://api.schwabapi.com/trader/v1";
const DEFAULT_REDIRECT_URI = "https://schwab-mcp.localhost/callback";
const DEFAULT_BIND_HOST_FOR_HTTPS = "127.0.0.1";

export function loadConfig(): SchwabConfig {
  const clientId = requiredEnv("SCHWAB_CLIENT_ID");
  const clientSecret = requiredEnv("SCHWAB_CLIENT_SECRET");

  return {
    clientId,
    clientSecret,
    ...sharedConfig(),
  };
}

export function loadConfigForStatus(): SchwabConfig {
  return {
    clientId: process.env.SCHWAB_CLIENT_ID ?? "",
    clientSecret: process.env.SCHWAB_CLIENT_SECRET ?? "",
    ...sharedConfig(),
  };
}

function sharedConfig(): Omit<SchwabConfig, "clientId" | "clientSecret"> {
  const redirectUri = process.env.SCHWAB_REDIRECT_URI ?? DEFAULT_REDIRECT_URI;
  const isHttpsRedirect = redirectUri.startsWith("https://");

  const explicitBindHost = process.env.SCHWAB_CALLBACK_BIND_HOST;
  const bindHost = explicitBindHost ?? (isHttpsRedirect ? DEFAULT_BIND_HOST_FOR_HTTPS : undefined);

  const bindPort = parseBindPort(process.env.SCHWAB_CALLBACK_BIND_PORT, "SCHWAB_CALLBACK_BIND_PORT")
    ?? (isHttpsRedirect ? parseBindPort(process.env.PORT, "PORT") : undefined);

  return {
    redirectUri,
    ...(bindHost ? { callbackBindHost: bindHost } : {}),
    ...(bindPort !== undefined ? { callbackBindPort: bindPort } : {}),
    tokenPath:
      process.env.SCHWAB_TOKEN_PATH ??
      join(homedir(), ".schwab-mcp-server", "tokens.json"),
    authorizationUrl:
      process.env.SCHWAB_AUTHORIZATION_URL ?? DEFAULT_AUTHORIZATION_URL,
    tokenUrl: process.env.SCHWAB_TOKEN_URL ?? DEFAULT_TOKEN_URL,
    marketDataBaseUrl:
      process.env.SCHWAB_MARKET_DATA_BASE_URL ?? DEFAULT_MARKET_DATA_BASE_URL,
    traderBaseUrl: process.env.SCHWAB_TRADER_BASE_URL ?? DEFAULT_TRADER_BASE_URL,
  };
}

function parseBindPort(raw: string | undefined, name: string): number | undefined {
  if (!raw) return undefined;
  const port = Number(raw);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`${name} must be a positive integer, got: ${raw}`);
  }
  return port;
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
