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
SCHWAB_REDIRECT_URI=http://127.0.0.1:51733/callback
```

In the Schwab developer portal, configure the app callback URL to match `SCHWAB_REDIRECT_URI`.

## Run Locally

```bash
bun run src/index.ts
```

The server speaks MCP over stdio, so it is meant to be launched by an MCP client rather than used directly in a browser.

## Cursor MCP Config

Example MCP server entry:

```json
{
  "mcpServers": {
    "schwab": {
      "command": "bun",
      "args": ["run", "~/schwab-mcp-server/src/index.ts"],
      "env": {
        "SCHWAB_CLIENT_ID": "your-app-client-id",
        "SCHWAB_CLIENT_SECRET": "your-app-client-secret",
        "SCHWAB_REDIRECT_URI": "http://127.0.0.1:51733/callback"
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
