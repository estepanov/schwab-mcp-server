import { homedir } from "node:os";
import { join } from "node:path";

export interface SchwabConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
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
const DEFAULT_REDIRECT_URI = "http://127.0.0.1:51733/callback";

export function loadConfig(): SchwabConfig {
  const clientId = requiredEnv("SCHWAB_CLIENT_ID");
  const clientSecret = requiredEnv("SCHWAB_CLIENT_SECRET");

  return {
    clientId,
    clientSecret,
    redirectUri: process.env.SCHWAB_REDIRECT_URI ?? DEFAULT_REDIRECT_URI,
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

export function loadConfigForStatus(): SchwabConfig {
  return {
    clientId: process.env.SCHWAB_CLIENT_ID ?? "",
    clientSecret: process.env.SCHWAB_CLIENT_SECRET ?? "",
    redirectUri: process.env.SCHWAB_REDIRECT_URI ?? DEFAULT_REDIRECT_URI,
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

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
