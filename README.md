# Schwab MCP Server

Local Bun-powered MCP server for read-only Charles Schwab Trader API and Market Data API access.

## Disclaimer

This is an independent, unofficial project. It is **not affiliated with, endorsed by, or sponsored by Charles Schwab & Co., Inc.** "Schwab" and related marks belong to their respective owners.

- **Read-only by design.** Order placement, replacement, and cancellation are intentionally not exposed. Even so, you are running this against your own brokerage account at your own risk. The authors accept no liability for any losses, missed trades, incorrect data, downtime, or other damages arising from use of this software.
- **No warranty.** The software is provided "as is", without warranty of any kind. Nothing here is financial, investment, tax, or legal advice.
- **Your responsibility to comply.** Use of the Schwab APIs is governed by Schwab's developer agreement, API terms of service, and data-use restrictions. You are responsible for reading and complying with those terms, including any limits on storage, redistribution, or display of market data and account information. Do not share API responses, account data, or tokens publicly.
- **Credentials stay local.** This server stores OAuth tokens on your local filesystem. Protect your `.env`, your token file, and your machine accordingly.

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

You will need to run portless with this first:

```sh
portless alias schwab-mcp 51733
```


## MCP Config


Example MCP server entry for Codex in `config.toml`:

```

[mcp_servers.schwab]
command = "/Users/coolest-user-in-the-world/.bun/bin/bun"
args = ["run", "src/index.ts"]
cwd = "/Users/coolest-user-in-the-world/Projects/shwabe/schwab-mcp-server"
startup_timeout_sec = 20
tool_timeout_sec = 120

[mcp_servers.schwab.env]
SCHWAB_REDIRECT_URI = "https://schwab-mcp.localhost/callback"
SCHWAB_CALLBACK_BIND_HOST = "127.0.0.1"
SCHWAB_CALLBACK_BIND_PORT = "51733"
```

Example MCP server entry for Claude in `settings.json`:

```json
{
  "mcpServers": {
    "schwab": {
      "command": "/Users/coolest-user-in-the-world/.bun/bin/bun",
      "args": ["run", "src/index.ts"],
      "cwd": "/Users/coolest-user-in-the-world/Projects/shwabe/schwab-mcp-server",
      "env": {
        "SCHWAB_REDIRECT_URI": "https://schwab-mcp.localhost/callback",
        "SCHWAB_CALLBACK_BIND_HOST": "127.0.0.1",
        "SCHWAB_CALLBACK_BIND_PORT": "51733"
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
