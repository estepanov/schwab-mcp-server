import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { TraderClient } from "../schwab/traderClient.js";
import type {
  AccountNumbersResponse,
  AccountResponse,
  AccountsResponse,
  Order,
  OrdersResponse,
  Transaction,
  TransactionsResponse,
  UserPreferenceResponse,
} from "../schwab/types/trader.js";
import { runJsonTool } from "./toolResult.js";

const orderStatuses = [
  "AWAITING_PARENT_ORDER",
  "AWAITING_CONDITION",
  "AWAITING_STOP_CONDITION",
  "AWAITING_MANUAL_REVIEW",
  "ACCEPTED",
  "AWAITING_UR_OUT",
  "PENDING_ACTIVATION",
  "QUEUED",
  "WORKING",
  "REJECTED",
  "PENDING_CANCEL",
  "CANCELED",
  "PENDING_REPLACE",
  "REPLACED",
  "FILLED",
  "EXPIRED",
  "NEW",
  "AWAITING_RELEASE_TIME",
  "PENDING_ACKNOWLEDGEMENT",
  "PENDING_RECALL",
  "UNKNOWN",
] as const;

const transactionTypes = [
  "TRADE",
  "RECEIVE_AND_DELIVER",
  "DIVIDEND_OR_INTEREST",
  "ACH_RECEIPT",
  "ACH_DISBURSEMENT",
  "CASH_RECEIPT",
  "CASH_DISBURSEMENT",
  "ELECTRONIC_FUND",
  "WIRE_OUT",
  "WIRE_IN",
  "JOURNAL",
  "MEMORANDUM",
  "MARGIN_CALL",
  "MONEY_MARKET",
  "SMA_ADJUSTMENT",
] as const;

export function registerTraderTools(server: McpServer, client: TraderClient): void {
  server.registerTool(
    "schwab_get_account_numbers",
    {
      title: "Schwab Get Account Numbers",
      description: "Get account numbers and their encrypted hash values.",
      inputSchema: {},
    },
    async () => runJsonTool<AccountNumbersResponse>(() => client.getAccountNumbers()),
  );

  server.registerTool(
    "schwab_get_accounts",
    {
      title: "Schwab Get Accounts",
      description: "Get linked account balances, optionally including positions.",
      inputSchema: {
        fields: z.literal("positions").optional(),
      },
    },
    async (input) => runJsonTool<AccountsResponse>(() => client.getAccounts(input)),
  );

  server.registerTool(
    "schwab_get_account",
    {
      title: "Schwab Get Account",
      description: "Get a specific account balance, optionally including positions.",
      inputSchema: {
        accountNumberHash: z.string().min(1),
        fields: z.literal("positions").optional(),
      },
    },
    async (input) => runJsonTool<AccountResponse>(() => client.getAccount(input)),
  );

  server.registerTool(
    "schwab_get_account_orders",
    {
      title: "Schwab Get Account Orders",
      description: "Get orders for a specific account over a time range.",
      inputSchema: {
        accountNumberHash: z.string().min(1),
        fromEnteredTime: z.string().datetime({ offset: true }),
        toEnteredTime: z.string().datetime({ offset: true }),
        maxResults: z.number().int().positive().optional(),
        status: z.enum(orderStatuses).optional(),
      },
    },
    async (input) => runJsonTool<OrdersResponse>(() => client.getAccountOrders(input)),
  );

  server.registerTool(
    "schwab_get_account_order",
    {
      title: "Schwab Get Account Order",
      description: "Get a specific order for a specific account.",
      inputSchema: {
        accountNumberHash: z.string().min(1),
        orderId: z.number().int().positive(),
      },
    },
    async (input) => runJsonTool<Order>(() => client.getAccountOrder(input)),
  );

  server.registerTool(
    "schwab_get_all_orders",
    {
      title: "Schwab Get All Orders",
      description: "Get orders for all linked accounts over a time range.",
      inputSchema: {
        fromEnteredTime: z.string().datetime({ offset: true }),
        toEnteredTime: z.string().datetime({ offset: true }),
        maxResults: z.number().int().positive().optional(),
        status: z.enum(orderStatuses).optional(),
      },
    },
    async (input) => runJsonTool<OrdersResponse>(() => client.getAllOrders(input)),
  );

  server.registerTool(
    "schwab_get_transactions",
    {
      title: "Schwab Get Transactions",
      description: "Get transactions for a specific account.",
      inputSchema: {
        accountNumberHash: z.string().min(1),
        startDate: z.string().datetime({ offset: true }),
        endDate: z.string().datetime({ offset: true }),
        types: z.array(z.enum(transactionTypes)).optional(),
        symbol: z.string().min(1).optional(),
      },
    },
    async (input) => runJsonTool<TransactionsResponse>(() => client.getTransactions(input)),
  );

  server.registerTool(
    "schwab_get_transaction",
    {
      title: "Schwab Get Transaction",
      description: "Get a specific transaction for a specific account.",
      inputSchema: {
        accountNumberHash: z.string().min(1),
        transactionId: z.number().int().positive(),
      },
    },
    async (input) => runJsonTool<Transaction>(() => client.getTransaction(input)),
  );

  server.registerTool(
    "schwab_get_user_preference",
    {
      title: "Schwab Get User Preference",
      description: "Get streamer and account preference information for the logged-in user.",
      inputSchema: {},
    },
    async () => runJsonTool<UserPreferenceResponse>(() => client.getUserPreference()),
  );
}
