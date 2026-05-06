import { ReauthorizationRequiredError, SchwabAuth } from "../auth/schwabAuth.js";
import type { SchwabConfig } from "../config.js";
import type { SchwabApiError } from "./types/common.js";

export class SchwabHttpClient {
  constructor(
    private readonly config: SchwabConfig,
    private readonly auth: SchwabAuth,
  ) {}

  marketData<TResponse>(
    path: string,
    query: Record<string, string | number | boolean | undefined> = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(this.config.marketDataBaseUrl, path, query);
  }

  trader<TResponse>(
    path: string,
    query: Record<string, string | number | boolean | undefined> = {},
  ): Promise<TResponse> {
    return this.request<TResponse>(this.config.traderBaseUrl, path, query);
  }

  private async request<TResponse>(
    baseUrl: string,
    path: string,
    query: Record<string, string | number | boolean | undefined>,
    didRefresh = false,
  ): Promise<TResponse> {
    const url = new URL(`${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`);
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    const accessToken = await this.auth.getAccessToken();
    const response = await fetch(url, {
      headers: {
        authorization: `Bearer ${accessToken}`,
        accept: "application/json",
      },
    });

    if (response.status === 401 && !didRefresh) {
      await this.auth.refreshAccessToken();
      return this.request<TResponse>(baseUrl, path, query, true);
    }

    const payload = await readJsonOrText(response);
    if (!response.ok) {
      if (response.status === 401) {
        throw new ReauthorizationRequiredError();
      }
      throw toSchwabApiError(response, payload, url.toString());
    }

    return payload as TResponse;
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

function toSchwabApiError(response: Response, body: unknown, url: string): SchwabApiError {
  return {
    status: response.status,
    statusText: response.statusText,
    url,
    body: isAllowedErrorBody(body) ? body : String(body),
  };
}

function isAllowedErrorBody(
  body: unknown,
): body is SchwabApiError["body"] {
  return typeof body === "string" || (typeof body === "object" && body !== null);
}
