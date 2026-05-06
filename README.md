# Schwab MCP Server

Local Bun-powered MCP server for read-only Charles Schwab Trader API and Market Data API access.

## What It Exposes

Auth tools:

- `schwab_auth_url`
- `schwab_auth_login`
- `schwab_auth_status`
- `schwab_auth_logout`

Market data tools:

- `schwab_get_quotes`
- `schwab_get_quote`
- `schwab_get_option_chain`
- `schwab_get_option_expiration_chain`
- `schwab_get_price_history`
- `schwab_get_movers`
- `schwab_get_market_hours`
- `schwab_get_single_market_hours`
- `schwab_get_instruments`
- `schwab_get_instrument_by_cusip`

Trader/account tools:

- `schwab_get_account_numbers`
- `schwab_get_accounts`
- `schwab_get_account`
- `schwab_get_account_orders`
- `schwab_get_account_order`
- `schwab_get_all_orders`
- `schwab_get_transactions`
- `schwab_get_transaction`
- `schwab_get_user_preference`

Order placement, replacement, and cancellation are intentionally not exposed in this version.

## Setup

Install dependencies:

```bash
bun install
```

Create a local `.env`:

```bash
cp .env.example .env
```

Fill in:

```bash
SCHWAB_CLIENT_ID=your-app-client-id
SCHWAB_CLIENT_SECRET=your-app-client-secret
# Default — leave as-is unless you know you need a different callback.
SCHWAB_REDIRECT_URI=https://schwab-mcp.localhost/callback
```

Schwab requires HTTPS redirect URIs, so the default callback is `https://schwab-mcp.localhost/callback`. Register that exact URL as the callback in the Schwab developer portal.

### HTTPS via portless.sh

This server has no built-in TLS; it relies on [portless.sh](https://portless.sh) (or any equivalent reverse proxy) to terminate TLS at `https://<name>.localhost:443` and proxy to `http://127.0.0.1:$PORT`. Install portless once, then launch the MCP server through it:

```bash
portless schwab-mcp bun run src/index.ts
```

When `SCHWAB_REDIRECT_URI` is HTTPS (the default), the OAuth listener automatically binds to `127.0.0.1` on `$PORT` (which portless injects). No further configuration is needed.

If you're using a different proxy or want to override the bind address explicitly, set `SCHWAB_CALLBACK_BIND_HOST` and/or `SCHWAB_CALLBACK_BIND_PORT`. If you want to bypass HTTPS entirely (only valid for `127.0.0.1` redirects, which Schwab permits as a loopback exception), set `SCHWAB_REDIRECT_URI=http://127.0.0.1:51733/callback` — the bind will then derive directly from the URI.

## Run Locally

```bash
portless schwab-mcp bun run src/index.ts
```

The server speaks MCP over stdio, so it is meant to be launched by an MCP client rather than used directly in a browser.

## Cursor MCP Config

Example MCP server entry:

```json
{
  "mcpServers": {
    "schwab": {
      "command": "portless",
      "args": ["schwab-mcp", "bun", "run", "~/schwab-mcp-server/src/index.ts"],
      "env": {
        "SCHWAB_CLIENT_ID": "your-app-client-id",
        "SCHWAB_CLIENT_SECRET": "your-app-client-secret"
      }
    }
  }
}
```

You can also keep credentials in `.env` when launching from this project directory.

## Login Flow

1. Start the server through your MCP client.
2. Call `schwab_auth_status` to confirm whether tokens already exist.
3. Call `schwab_auth_login`.
4. Complete the Schwab login and account authorization in the browser.
5. After the localhost callback completes, call `schwab_auth_status` again.

Access tokens are refreshed automatically before expiry. Schwab refresh tokens are treated as valid for 7 days; after that, run `schwab_auth_login` again.

By default, tokens are stored at:

```text
~/.schwab-mcp-server/tokens.json
```

Override with `SCHWAB_TOKEN_PATH` if needed. Token files are written with restrictive permissions where the OS allows it.

## Response Types

The server keeps named TypeScript response types in:

- `src/schwab/types/auth.ts`
- `src/schwab/types/marketData.ts`
- `src/schwab/types/trader.ts`
- `src/schwab/types/common.ts`

Raw HTTP responses are typed at the client boundary, and MCP tool implementations format results from those named domain types rather than untyped JSON blobs.

## Verification

Run static checks:

```bash
bun run typecheck
```

Run smoke tests:

```bash
bun test
```

The automated smoke test starts the stdio server, lists tools, and verifies unauthenticated auth status. Live Schwab API calls require real app credentials plus browser authorization.
