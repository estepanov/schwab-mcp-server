import type { SchwabHttpClient } from "./httpClient.js";
import type {
  InstrumentProjection,
  InstrumentResponse,
  InstrumentsResponse,
  Market,
  MarketHoursResponse,
  MoversFrequency,
  MoversIndex,
  MoversResponse,
  MoversSort,
  OptionChainResponse,
  OptionContractType,
  OptionMonth,
  OptionRange,
  OptionStrategy,
  OptionType,
  PriceHistoryFrequencyType,
  PriceHistoryPeriodType,
  PriceHistoryResponse,
  QuoteEntitlement,
  QuoteField,
  QuoteResponse,
  QuotesResponse,
  SingleMarketHoursResponse,
  OptionExpirationChainResponse,
} from "./types/marketData.js";

export class MarketDataClient {
  constructor(private readonly http: SchwabHttpClient) {}

  getQuotes(input: {
    symbols: string[];
    fields?: QuoteField[] | undefined;
    indicative?: boolean | undefined;
  }): Promise<QuotesResponse> {
    return this.http.marketData<QuotesResponse>("/quotes", {
      symbols: input.symbols.join(","),
      fields: input.fields?.join(","),
      indicative: input.indicative,
    });
  }

  getQuote(input: {
    symbol: string;
    fields?: QuoteField[] | undefined;
  }): Promise<QuoteResponse> {
    return this.http.marketData<QuoteResponse>(`/${encodeURIComponent(input.symbol)}/quotes`, {
      fields: input.fields?.join(","),
    });
  }

  getOptionChain(input: OptionChainRequest): Promise<OptionChainResponse> {
    return this.http.marketData<OptionChainResponse>("/chains", serializeOptionChainRequest(input));
  }

  getOptionExpirationChain(symbol: string): Promise<OptionExpirationChainResponse> {
    return this.http.marketData<OptionExpirationChainResponse>("/expirationchain", { symbol });
  }

  getPriceHistory(input: PriceHistoryRequest): Promise<PriceHistoryResponse> {
    return this.http.marketData<PriceHistoryResponse>("/pricehistory", serializePriceHistoryRequest(input));
  }

  getMovers(input: {
    index: MoversIndex;
    sort?: MoversSort | undefined;
    frequency?: MoversFrequency | undefined;
  }): Promise<MoversResponse> {
    return this.http.marketData<MoversResponse>(`/movers/${encodeURIComponent(input.index)}`, {
      sort: input.sort,
      frequency: input.frequency,
    });
  }

  getMarketHours(input: {
    markets: Market[];
    date?: string | undefined;
  }): Promise<MarketHoursResponse> {
    return this.http.marketData<MarketHoursResponse>("/markets", {
      markets: input.markets.join(","),
      date: input.date,
    });
  }

  getSingleMarketHours(input: {
    market: Market;
    date?: string | undefined;
  }): Promise<SingleMarketHoursResponse> {
    return this.http.marketData<SingleMarketHoursResponse>(`/markets/${input.market}`, {
      date: input.date,
    });
  }

  getInstruments(input: {
    symbol: string;
    projection: InstrumentProjection;
  }): Promise<InstrumentsResponse> {
    return this.http.marketData<InstrumentsResponse>("/instruments", input);
  }

  getInstrumentByCusip(cusip: string): Promise<InstrumentResponse> {
    return this.http.marketData<InstrumentResponse>(`/instruments/${encodeURIComponent(cusip)}`);
  }
}

export interface OptionChainRequest {
  symbol: string;
  contractType?: OptionContractType | undefined;
  strikeCount?: number | undefined;
  includeUnderlyingQuote?: boolean | undefined;
  strategy?: OptionStrategy | undefined;
  interval?: number | undefined;
  strike?: number | undefined;
  range?: OptionRange | undefined;
  fromDate?: string | undefined;
  toDate?: string | undefined;
  volatility?: number | undefined;
  underlyingPrice?: number | undefined;
  interestRate?: number | undefined;
  daysToExpiration?: number | undefined;
  expMonth?: OptionMonth | undefined;
  optionType?: OptionType | undefined;
  entitlement?: QuoteEntitlement | undefined;
}

export interface PriceHistoryRequest {
  symbol: string;
  periodType?: PriceHistoryPeriodType | undefined;
  period?: number | undefined;
  frequencyType?: PriceHistoryFrequencyType | undefined;
  frequency?: number | undefined;
  startDate?: number | undefined;
  endDate?: number | undefined;
  needExtendedHoursData?: boolean | undefined;
  needPreviousClose?: boolean | undefined;
}

function serializeOptionChainRequest(
  input: OptionChainRequest,
): Record<string, string | number | boolean | undefined> {
  return { ...input };
}

function serializePriceHistoryRequest(
  input: PriceHistoryRequest,
): Record<string, string | number | boolean | undefined> {
  return { ...input };
}
