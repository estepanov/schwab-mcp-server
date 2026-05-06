# schwab-mcp-server

## Commands

- `bun install` — install dependencies
- `bun run src/index.ts` (or `bun start`) — run the MCP server (stdio)
- `bun run typecheck` — `tsc --noEmit`
- `bun test` — run all tests
- `bun run smoke` — run only `test/smoke.test.ts` (spawns the stdio server, lists tools, checks unauthenticated `schwab_auth_status`)
- `bun test path/to/file.test.ts` — run a single test file
- `bun run check` / `bun run check:fix` — Biome lint+format (also `lint`, `format`)

Runtime is Bun + TypeScript (NodeNext, strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Indentation is tabs (Biome), strings double-quoted.

## Architecture

This is a local stdio MCP server exposing **read-only** Charles Schwab Trader + Market Data APIs. Order placement/replace/cancel is intentionally not exposed.

Composition root is `src/index.ts` → `createSchwabMcpServer()`:

```
loadConfigForStatus() ──► SchwabConfig
        │
        ▼
   SchwabAuth ──► TokenStore (file at SCHWAB_TOKEN_PATH or ~/.schwab-mcp-server/tokens.json)
        │
        ▼
   SchwabHttpClient ──► MarketDataClient, TraderClient
        │
        ▼
   register{Auth,MarketData,Trader}Tools(server, ...)
```

Key boundaries:

- **`src/config.ts`** — two loaders. `loadConfig()` throws if `SCHWAB_CLIENT_ID`/`SECRET` are missing; `loadConfigForStatus()` tolerates missing creds so the server can boot and report `schwab_auth_status` without credentials. The composition root uses the tolerant variant — auth tools must keep working even when unconfigured.
- **`src/auth/schwabAuth.ts`** — OAuth flow. `login()` spins up a one-shot `node:http` server bound to the host/port parsed from `SCHWAB_REDIRECT_URI`, opens the system browser, validates `state`, and exchanges the code. Schwab does not return a refresh-token expiry, so we synthesize one as **7 days** (`SCHWAB_REFRESH_TOKEN_TTL_MS`). `getAccessToken()` auto-refreshes with a 60s skew. Past 7 days, `ReauthorizationRequiredError` is thrown — callers must surface this as "run `schwab_auth_login` again."
- **`src/schwab/httpClient.ts`** — single `request()` with one-shot 401 retry: on 401 it calls `auth.refreshAccessToken()` and retries once (`didRefresh` guard). Two thin wrappers (`marketData`, `trader`) just pick the base URL. Errors return a structured `SchwabApiError` (status, statusText, url, body).
- **`src/schwab/{marketDataClient,traderClient}.ts`** — typed wrappers that build query params and call `httpClient`. They return the named domain types from `src/schwab/types/*.ts` rather than untyped JSON. When adding endpoints, add a typed response shape in `types/` first, then the client method, then the tool.
- **`src/tools/*.ts`** — MCP tool registration. All handlers go through `runJsonTool()` from `tools/toolResult.ts`, which JSON-stringifies success and converts thrown errors (including `ReauthorizationRequiredError` and `SchwabApiError`) into `isError: true` tool results. Tool input schemas use Zod.

Tool naming: every exposed tool is prefixed `schwab_` (see README for the full list). Auth tools: `schwab_auth_url|login|status|logout`.

## OAuth / Local Callback

Schwab requires HTTPS redirect URIs, so the default `SCHWAB_REDIRECT_URI` is `https://schwab-mcp.localhost/callback` and the server is meant to run behind [portless.sh](https://portless.sh), which terminates TLS at `:443` and proxies to `127.0.0.1:$PORT`. The server has no built-in TLS.

Bind resolution in `src/config.ts` `sharedConfig()`:

- HTTPS redirect URI → bind host defaults to `127.0.0.1`, bind port defaults to `process.env.PORT` (set by portless).
- HTTP redirect URI (e.g. `http://127.0.0.1:51733/callback`, the loopback exception) → bind derives from the parsed URI host/port.
- `SCHWAB_CALLBACK_BIND_HOST` / `SCHWAB_CALLBACK_BIND_PORT` always override.

If a login is attempted with an HTTPS redirect URI but no resolvable bind port (no `PORT`, no override), `waitForAuthorizationCode()` throws an actionable error instead of silently trying to bind 443.

## Tests

`test/smoke.test.ts` is the only automated test. It spawns `bun run src/index.ts` as a subprocess, speaks MCP over its stdio, and asserts tool listing + an unauthenticated `schwab_auth_status` response. Live API calls require real credentials and a manual browser login and are not covered by tests.
