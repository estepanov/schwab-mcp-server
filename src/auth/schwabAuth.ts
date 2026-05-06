import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";

import type { SchwabConfig } from "../config.js";
import type {
  AuthLoginResult,
  AuthStatus,
  AuthUrlResult,
  SchwabOAuthErrorResponse,
  SchwabOAuthTokenResponse,
  StoredSchwabTokenSet,
} from "../schwab/types/auth.js";
import { TokenStore } from "./tokenStore.js";

const ACCESS_TOKEN_SKEW_MS = 60_000;
const SCHWAB_REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export class ReauthorizationRequiredError extends Error {
  constructor(message = "Schwab refresh token is expired or invalid; reauthorize required.") {
    super(message);
    this.name = "ReauthorizationRequiredError";
  }
}

export class SchwabAuth {
  readonly tokenStore: TokenStore;

  constructor(private readonly config: SchwabConfig) {
    this.tokenStore = new TokenStore(config.tokenPath);
  }

  createAuthorizationUrl(): AuthUrlResult {
    const url = new URL(this.config.authorizationUrl);
    url.searchParams.set("client_id", this.config.clientId);
    url.searchParams.set("redirect_uri", this.config.redirectUri);

    return {
      authorizationUrl: url.toString(),
      redirectUri: this.config.redirectUri,
    };
  }

  async login(options: { timeoutMs?: number; openBrowser?: boolean | undefined } = {}): Promise<AuthLoginResult> {
    const timeoutMs = options.timeoutMs ?? 120_000;
    const state = randomBytes(16).toString("hex");
    const authUrl = this.createAuthorizationUrlWithState(state);

    const codePromise = this.waitForAuthorizationCode(state, timeoutMs);
    if (options.openBrowser ?? true) {
      openBrowser(authUrl.authorizationUrl);
    }

    const code = await codePromise;
    const tokens = await this.exchangeAuthorizationCode(code);
    await this.tokenStore.write(tokens);

    return {
      ...(await this.status()),
      message: "Schwab OAuth login completed.",
    };
  }

  async status(): Promise<AuthStatus> {
    const tokens = await this.tokenStore.read();
    const now = Date.now();
    const refreshTokenExpiresAt = tokens?.refreshTokenExpiresAt;
    const needsReauthorization =
      !tokens || new Date(tokens.refreshTokenExpiresAt).getTime() <= now;

    return {
      configured: Boolean(this.config.clientId && this.config.clientSecret),
      authenticated: Boolean(tokens) && !needsReauthorization,
      tokenPath: this.tokenStore.path,
      accessTokenExpiresAt: tokens?.accessTokenExpiresAt,
      refreshTokenExpiresAt,
      needsReauthorization,
    };
  }

  async logout(): Promise<AuthStatus> {
    await this.tokenStore.clear();
    return this.status();
  }

  async getAccessToken(): Promise<string> {
    const tokens = await this.tokenStore.read();
    if (!tokens) {
      throw new ReauthorizationRequiredError("No Schwab OAuth tokens found; run schwab_auth_login first.");
    }

    if (this.isRefreshTokenExpired(tokens)) {
      throw new ReauthorizationRequiredError();
    }

    if (this.isAccessTokenCurrent(tokens)) {
      return tokens.accessToken;
    }

    const refreshed = await this.refresh(tokens);
    await this.tokenStore.write(refreshed);
    return refreshed.accessToken;
  }

  async refreshAccessToken(): Promise<StoredSchwabTokenSet> {
    const tokens = await this.tokenStore.read();
    if (!tokens || this.isRefreshTokenExpired(tokens)) {
      throw new ReauthorizationRequiredError();
    }
    const refreshed = await this.refresh(tokens);
    await this.tokenStore.write(refreshed);
    return refreshed;
  }

  private createAuthorizationUrlWithState(state: string): AuthUrlResult {
    const result = this.createAuthorizationUrl();
    const url = new URL(result.authorizationUrl);
    url.searchParams.set("state", state);
    return { ...result, authorizationUrl: url.toString() };
  }

  private async waitForAuthorizationCode(expectedState: string, timeoutMs: number): Promise<string> {
    const redirectUrl = new URL(this.config.redirectUri);
    const hostname = this.config.callbackBindHost ?? redirectUrl.hostname;
    const callbackPath = redirectUrl.pathname || "/";

    let port = this.config.callbackBindPort;
    if (port === undefined) {
      if (redirectUrl.protocol === "https:") {
        throw new Error(
          `Cannot bind a local OAuth listener for ${this.config.redirectUri}: HTTPS redirect URIs require a TLS-terminating proxy. ` +
            "Run via portless.sh (which sets PORT) or set SCHWAB_CALLBACK_BIND_PORT to the upstream HTTP port.",
        );
      }
      port = Number(redirectUrl.port || 80);
    }

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        server.close();
        reject(new Error("Timed out waiting for Schwab OAuth callback."));
      }, timeoutMs);

      const server = createServer((req, res) => {
        try {
          const requestUrl = new URL(req.url ?? "/", this.config.redirectUri);
          if (requestUrl.pathname !== callbackPath) {
            res.writeHead(404);
            res.end("Not found");
            return;
          }

          const error = requestUrl.searchParams.get("error");
          if (error) {
            throw new Error(
              requestUrl.searchParams.get("error_description") ??
                `Schwab OAuth returned error: ${error}`,
            );
          }

          const state = requestUrl.searchParams.get("state");
          if (state && state !== expectedState) {
            throw new Error("OAuth state mismatch.");
          }

          const code = requestUrl.searchParams.get("code");
          if (!code) {
            throw new Error("OAuth callback did not include a code parameter.");
          }

          res.writeHead(200, { "content-type": "text/html" });
          res.end("<h1>Schwab authentication complete</h1><p>You can return to your MCP client.</p>");
          clearTimeout(timeout);
          server.close();
          resolve(code);
        } catch (error) {
          res.writeHead(400, { "content-type": "text/plain" });
          res.end(error instanceof Error ? error.message : "OAuth callback failed.");
          clearTimeout(timeout);
          server.close();
          reject(error);
        }
      });

      server.listen(port, hostname);
    });
  }

  private async exchangeAuthorizationCode(code: string): Promise<StoredSchwabTokenSet> {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: this.config.redirectUri,
    });
    return this.requestTokens(body, undefined, undefined);
  }

  private async refresh(tokens: StoredSchwabTokenSet): Promise<StoredSchwabTokenSet> {
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: tokens.refreshToken,
    });
    return this.requestTokens(body, tokens.refreshToken, tokens.refreshTokenExpiresAt);
  }

  private async requestTokens(
    body: URLSearchParams,
    fallbackRefreshToken: string | undefined,
    fallbackRefreshTokenExpiresAt: string | undefined,
  ): Promise<StoredSchwabTokenSet> {
    const response = await fetch(this.config.tokenUrl, {
      method: "POST",
      headers: {
        authorization: `Basic ${Buffer.from(
          `${this.config.clientId}:${this.config.clientSecret}`,
        ).toString("base64")}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body,
    });

    const payload = (await readJsonOrText(response)) as
      | SchwabOAuthTokenResponse
      | SchwabOAuthErrorResponse;

    if (!response.ok) {
      const message =
        typeof payload === "object" && payload && "error" in payload
          ? `${payload.error}${payload.error_description ? `: ${payload.error_description}` : ""}`
          : `Schwab OAuth token request failed with ${response.status}.`;
      if (response.status === 400 || response.status === 401) {
        throw new ReauthorizationRequiredError(message);
      }
      throw new Error(message);
    }

    if (!("access_token" in payload)) {
      throw new Error("Schwab OAuth token response did not include an access token.");
    }

    const now = Date.now();
    return {
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token ?? fallbackRefreshToken ?? "",
      tokenType: payload.token_type,
      scope: payload.scope,
      idToken: payload.id_token,
      createdAt: new Date(now).toISOString(),
      accessTokenExpiresAt: new Date(now + payload.expires_in * 1000).toISOString(),
      refreshTokenExpiresAt:
        payload.refresh_token || !fallbackRefreshTokenExpiresAt
          ? new Date(now + SCHWAB_REFRESH_TOKEN_TTL_MS).toISOString()
          : fallbackRefreshTokenExpiresAt,
    };
  }

  private isAccessTokenCurrent(tokens: StoredSchwabTokenSet): boolean {
    return new Date(tokens.accessTokenExpiresAt).getTime() - ACCESS_TOKEN_SKEW_MS > Date.now();
  }

  private isRefreshTokenExpired(tokens: StoredSchwabTokenSet): boolean {
    return new Date(tokens.refreshTokenExpiresAt).getTime() <= Date.now();
  }
}

async function readJsonOrText(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return {};
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function openBrowser(url: string): void {
  const command =
    process.platform === "darwin"
      ? "open"
      : process.platform === "win32"
        ? "cmd"
        : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  const child = spawn(command, args, { detached: true, stdio: "ignore" });
  child.unref();
}
