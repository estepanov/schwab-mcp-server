import type { SchwabHttpClient } from "./httpClient.js";
import type {
  AccountNumberHash,
  AccountNumbersResponse,
  AccountResponse,
  AccountsResponse,
  Order,
  OrdersResponse,
  OrderStatus,
  Transaction,
  TransactionsResponse,
  TransactionType,
  UserPreferenceResponse,
} from "./types/trader.js";

export class TraderClient {
  constructor(private readonly http: SchwabHttpClient) {}

  getAccountNumbers(): Promise<AccountNumbersResponse> {
    return this.http.trader<AccountNumberHash[]>("/accounts/accountNumbers");
  }

  getAccounts(input: { fields?: "positions" | undefined }): Promise<AccountsResponse> {
    return this.http.trader<AccountsResponse>("/accounts", input);
  }

  getAccount(input: {
    accountNumberHash: string;
    fields?: "positions" | undefined;
  }): Promise<AccountResponse> {
    return this.http.trader<AccountResponse>(
      `/accounts/${encodeURIComponent(input.accountNumberHash)}`,
      { fields: input.fields },
    );
  }

  getAccountOrders(input: OrdersQuery & { accountNumberHash: string }): Promise<OrdersResponse> {
    return this.http.trader<OrdersResponse>(
      `/accounts/${encodeURIComponent(input.accountNumberHash)}/orders`,
      serializeOrdersQuery(input),
    );
  }

  getAccountOrder(input: {
    accountNumberHash: string;
    orderId: number;
  }): Promise<Order> {
    return this.http.trader<Order>(
      `/accounts/${encodeURIComponent(input.accountNumberHash)}/orders/${input.orderId}`,
    );
  }

  getAllOrders(input: OrdersQuery): Promise<OrdersResponse> {
    return this.http.trader<OrdersResponse>("/orders", serializeOrdersQuery(input));
  }

  getTransactions(input: TransactionsQuery & { accountNumberHash: string }): Promise<TransactionsResponse> {
    return this.http.trader<TransactionsResponse>(
      `/accounts/${encodeURIComponent(input.accountNumberHash)}/transactions`,
      serializeTransactionsQuery(input),
    );
  }

  getTransaction(input: {
    accountNumberHash: string;
    transactionId: number;
  }): Promise<Transaction> {
    return this.http.trader<Transaction>(
      `/accounts/${encodeURIComponent(input.accountNumberHash)}/transactions/${input.transactionId}`,
    );
  }

  getUserPreference(): Promise<UserPreferenceResponse> {
    return this.http.trader<UserPreferenceResponse>("/userPreference");
  }
}

export interface OrdersQuery {
  fromEnteredTime: string;
  toEnteredTime: string;
  maxResults?: number | undefined;
  status?: OrderStatus | undefined;
}

export interface TransactionsQuery {
  startDate: string;
  endDate: string;
  types?: TransactionType[] | undefined;
  symbol?: string | undefined;
}

function serializeOrdersQuery(
  input: OrdersQuery,
): Record<string, string | number | boolean | undefined> {
  return {
    fromEnteredTime: input.fromEnteredTime,
    toEnteredTime: input.toEnteredTime,
    maxResults: input.maxResults,
    status: input.status,
  };
}

function serializeTransactionsQuery(
  input: TransactionsQuery,
): Record<string, string | number | boolean | undefined> {
  return {
    startDate: input.startDate,
    endDate: input.endDate,
    types: input.types?.join(","),
    symbol: input.symbol,
  };
}
