import { homedir } from "node:os";
import { join } from "node:path";

export interface SchwabConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  callbackBindHost: string | undefined;
  callbackBindPort: number | undefined;
  tokenPath: string;
  authorizationUrl: string;
  tokenUrl: string;
  marketDataBaseUrl: string;
  traderBaseUrl: string;
}

const DEFAULT_AUTHORIZATION_URL =
  "https://api.schwabapi.com/v1/oauth/authorize";
const DEFAULT_TOKEN_URL = "https://api.schwabapi.com/v1/oauth/token";
const DEFAULT_MARKET_DATA_BASE_URL = "https://api.schwabapi.com/marketdata/v1";
const DEFAULT_TRADER_BASE_URL = "https://api.schwabapi.com/trader/v1";
const DEFAULT_REDIRECT_URI = "https://schwab-mcp.localhost/callback";
const DEFAULT_BIND_HOST_FOR_HTTPS = "127.0.0.1";

export function loadConfig({
  requireCredentials,
}: { requireCredentials: boolean }): SchwabConfig {
  const readCredential = requireCredentials ? requiredEnv : optionalOrEmpty;
  const redirectUri = optionalEnv("SCHWAB_REDIRECT_URI") ?? DEFAULT_REDIRECT_URI;
  const { bindHost, bindPort } = resolveCallbackBinding(redirectUri);

  return {
    clientId: readCredential("SCHWAB_CLIENT_ID"),
    clientSecret: readCredential("SCHWAB_CLIENT_SECRET"),
    redirectUri,
    callbackBindHost: bindHost,
    callbackBindPort: bindPort,
    tokenPath:
      optionalEnv("SCHWAB_TOKEN_PATH") ??
      join(homedir(), ".schwab-mcp-server", "tokens.json"),
    authorizationUrl:
      optionalEnv("SCHWAB_AUTHORIZATION_URL") ?? DEFAULT_AUTHORIZATION_URL,
    tokenUrl: optionalEnv("SCHWAB_TOKEN_URL") ?? DEFAULT_TOKEN_URL,
    marketDataBaseUrl:
      optionalEnv("SCHWAB_MARKET_DATA_BASE_URL") ??
      DEFAULT_MARKET_DATA_BASE_URL,
    traderBaseUrl:
      optionalEnv("SCHWAB_TRADER_BASE_URL") ?? DEFAULT_TRADER_BASE_URL,
  };
}

function resolveCallbackBinding(redirectUri: string): {
  bindHost: string | undefined;
  bindPort: number | undefined;
} {
  const isHttpsRedirect = redirectUri.startsWith("https://");

  const bindHost =
    optionalEnv("SCHWAB_CALLBACK_BIND_HOST") ??
    (isHttpsRedirect ? DEFAULT_BIND_HOST_FOR_HTTPS : undefined);

  const bindPort =
    parseBindPort(
      optionalEnv("SCHWAB_CALLBACK_BIND_PORT"),
      "SCHWAB_CALLBACK_BIND_PORT",
    ) ??
    (isHttpsRedirect ? parseBindPort(optionalEnv("PORT"), "PORT") : undefined);

  return { bindHost, bindPort };
}

function parseBindPort(
  raw: string | undefined,
  name: string,
): number | undefined {
  if (!raw) return undefined;
  const port = Number(raw);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`${name} must be a positive integer, got: ${raw}`);
  }
  return port;
}

function requiredEnv(name: string): string {
  const value = optionalEnv(name);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optionalOrEmpty(name: string): string {
  return optionalEnv(name) ?? "";
}

// Treats empty strings as unset so blank env vars fall back to defaults.
function optionalEnv(name: string): string | undefined {
  const value = process.env[name];
  return value === "" ? undefined : value;
}
