import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { MarketDataClient } from "../schwab/marketDataClient.js";
import type {
  InstrumentResponse,
  InstrumentsResponse,
  MarketHoursResponse,
  MoversResponse,
  OptionChainResponse,
  OptionExpirationChainResponse,
  PriceHistoryResponse,
  QuoteResponse,
  QuotesResponse,
  SingleMarketHoursResponse,
} from "../schwab/types/marketData.js";
import { runJsonTool } from "./toolResult.js";

const quoteFields = ["quote", "fundamental", "extended", "reference", "regular", "all"] as const;
const markets = ["equity", "option", "bond", "future", "forex"] as const;
const instrumentProjections = [
  "symbol-search",
  "symbol-regex",
  "desc-search",
  "desc-regex",
  "search",
  "fundamental",
] as const;

export function registerMarketDataTools(server: McpServer, client: MarketDataClient): void {
  server.registerTool(
    "schwab_get_quotes",
    {
      title: "Schwab Get Quotes",
      description: "Get market data quotes for a list of symbols.",
      inputSchema: {
        symbols: z.array(z.string().min(1)).min(1),
        fields: z.array(z.enum(quoteFields)).optional(),
        indicative: z.boolean().optional(),
      },
    },
    async (input) => runJsonTool<QuotesResponse>(() => client.getQuotes(input)),
  );

  server.registerTool(
    "schwab_get_quote",
    {
      title: "Schwab Get Quote",
      description: "Get market data quote for a single symbol.",
      inputSchema: {
        symbol: z.string().min(1),
        fields: z.array(z.enum(quoteFields)).optional(),
      },
    },
    async (input) => runJsonTool<QuoteResponse>(() => client.getQuote(input)),
  );

  server.registerTool(
    "schwab_get_option_chain",
    {
      title: "Schwab Get Option Chain",
      description: "Get option chains for an optionable symbol.",
      inputSchema: {
        symbol: z.string().min(1),
        contractType: z.enum(["CALL", "PUT", "ALL"]).optional(),
        strikeCount: z.number().int().positive().optional(),
        includeUnderlyingQuote: z.boolean().optional(),
        strategy: z
          .enum([
            "SINGLE",
            "ANALYTICAL",
            "COVERED",
            "VERTICAL",
            "CALENDAR",
            "STRANGLE",
            "STRADDLE",
            "BUTTERFLY",
            "CONDOR",
            "DIAGONAL",
            "COLLAR",
            "ROLL",
          ])
          .optional(),
        interval: z.number().positive().optional(),
        strike: z.number().positive().optional(),
        range: z.enum(["ITM", "NTM", "OTM", "SAK", "SBK", "SNK", "ALL"]).optional(),
        fromDate: z.string().optional(),
        toDate: z.string().optional(),
        volatility: z.number().optional(),
        underlyingPrice: z.number().optional(),
        interestRate: z.number().optional(),
        daysToExpiration: z.number().int().nonnegative().optional(),
        expMonth: z
          .enum(["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC", "ALL"])
          .optional(),
        optionType: z.enum(["S", "NS", "ALL"]).optional(),
        entitlement: z.enum(["PN", "NP", "PP"]).optional(),
      },
    },
    async (input) => runJsonTool<OptionChainResponse>(() => client.getOptionChain(input)),
  );

  server.registerTool(
    "schwab_get_option_expiration_chain",
    {
      title: "Schwab Get Option Expiration Chain",
      description: "Get option expiration dates for an optionable symbol.",
      inputSchema: {
        symbol: z.string().min(1),
      },
    },
    async ({ symbol }) =>
      runJsonTool<OptionExpirationChainResponse>(() => client.getOptionExpirationChain(symbol)),
  );

  server.registerTool(
    "schwab_get_price_history",
    {
      title: "Schwab Get Price History",
      description: "Get historical candles for a symbol.",
      inputSchema: {
        symbol: z.string().min(1),
        periodType: z.enum(["day", "month", "year", "ytd"]).optional(),
        period: z.number().int().positive().optional(),
        frequencyType: z.enum(["minute", "daily", "weekly", "monthly"]).optional(),
        frequency: z.number().int().positive().optional(),
        startDate: z.number().int().optional(),
        endDate: z.number().int().optional(),
        needExtendedHoursData: z.boolean().optional(),
        needPreviousClose: z.boolean().optional(),
      },
    },
    async (input) => runJsonTool<PriceHistoryResponse>(() => client.getPriceHistory(input)),
  );

  server.registerTool(
    "schwab_get_movers",
    {
      title: "Schwab Get Movers",
      description: "Get market movers for a supported index.",
      inputSchema: {
        index: z.enum(["$DJI", "$COMPX", "$SPX", "NYSE", "NASDAQ", "OTCBB", "INDEX_ALL", "EQUITY_ALL", "OPTION_ALL", "OPTION_PUT", "OPTION_CALL"]),
        sort: z.enum(["VOLUME", "TRADES", "PERCENT_CHANGE_UP", "PERCENT_CHANGE_DOWN"]).optional(),
        frequency: z.union([z.literal(0), z.literal(1), z.literal(5), z.literal(10), z.literal(30), z.literal(60)]).optional(),
      },
    },
    async (input) => runJsonTool<MoversResponse>(() => client.getMovers(input)),
  );

  server.registerTool(
    "schwab_get_market_hours",
    {
      title: "Schwab Get Market Hours",
      description: "Get market hours for one or more markets.",
      inputSchema: {
        markets: z.array(z.enum(markets)).min(1),
        date: z.string().optional(),
      },
    },
    async (input) => runJsonTool<MarketHoursResponse>(() => client.getMarketHours(input)),
  );

  server.registerTool(
    "schwab_get_single_market_hours",
    {
      title: "Schwab Get Single Market Hours",
      description: "Get market hours for a single market.",
      inputSchema: {
        market: z.enum(markets),
        date: z.string().optional(),
      },
    },
    async (input) =>
      runJsonTool<SingleMarketHoursResponse>(() => client.getSingleMarketHours(input)),
  );

  server.registerTool(
    "schwab_get_instruments",
    {
      title: "Schwab Get Instruments",
      description: "Search instruments by symbol or description.",
      inputSchema: {
        symbol: z.string().min(1),
        projection: z.enum(instrumentProjections),
      },
    },
    async (input) => runJsonTool<InstrumentsResponse>(() => client.getInstruments(input)),
  );

  server.registerTool(
    "schwab_get_instrument_by_cusip",
    {
      title: "Schwab Get Instrument By CUSIP",
      description: "Get an instrument by CUSIP.",
      inputSchema: {
        cusip: z.string().min(1),
      },
    },
    async ({ cusip }) => runJsonTool<InstrumentResponse>(() => client.getInstrumentByCusip(cusip)),
  );
}
