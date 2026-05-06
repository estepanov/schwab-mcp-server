import type { ISODate, ISODateTime, MillisecondsSinceEpoch } from "./common.js";

export type QuoteAssetMainType =
  | "EQUITY"
  | "OPTION"
  | "INDEX"
  | "MUTUAL_FUND"
  | "FUTURE"
  | "FOREX"
  | "FUTURE_OPTION";

export type QuoteField =
  | "quote"
  | "fundamental"
  | "extended"
  | "reference"
  | "regular"
  | "all";

export type QuoteEntitlement = "PN" | "NP" | "PP";

export interface QuotesResponse {
  [symbol: string]: SchwabQuote;
}

export type QuoteResponse = SchwabQuote;

export type SchwabQuote =
  | EquityQuote
  | OptionQuote
  | IndexQuote
  | MutualFundQuote
  | FutureQuote
  | FutureOptionQuote
  | ForexQuote;

export interface BaseQuote {
  assetMainType: QuoteAssetMainType;
  assetSubType?: string;
  ssid?: number;
  symbol: string;
  realtime?: boolean;
}

export interface EquityQuote extends BaseQuote {
  assetMainType: "EQUITY";
  quoteType?: "NBBO" | "NFL";
  quote?: EquityQuoteData;
  fundamental?: EquityFundamentalData;
  extended?: EquityExtendedData;
  reference?: EquityReferenceData;
  regular?: EquityRegularData;
}

export interface EquityQuoteData {
  "52WeekHigh"?: number;
  "52WeekLow"?: number;
  askMICId?: string;
  askPrice?: number;
  askSize?: number;
  askTime?: MillisecondsSinceEpoch;
  bidMICId?: string;
  bidPrice?: number;
  bidSize?: number;
  bidTime?: MillisecondsSinceEpoch;
  closePrice?: number;
  highPrice?: number;
  lastMICId?: string;
  lastPrice?: number;
  lastSize?: number;
  lowPrice?: number;
  mark?: number;
  markChange?: number;
  markPercentChange?: number;
  netChange?: number;
  netPercentChange?: number;
  openPrice?: number;
  postMarketChange?: number;
  postMarketPercentChange?: number;
  quoteTime?: MillisecondsSinceEpoch;
  securityStatus?: string;
  totalVolume?: number;
  tradeTime?: MillisecondsSinceEpoch;
  volatility?: number;
}

export interface EquityFundamentalData {
  avg10DaysVolume?: number;
  avg1YearVolume?: number;
  declarationDate?: ISODate;
  divAmount?: number;
  divExDate?: ISODate;
  divFreq?: number;
  divPayAmount?: number;
  divPayDate?: ISODate;
  divYield?: number;
  eps?: number;
  fundLeverageFactor?: number;
  lastEarningsDate?: ISODate;
  nextDivExDate?: ISODate;
  nextDivPayDate?: ISODate;
  peRatio?: number;
}

export interface EquityExtendedData {
  askPrice?: number;
  askSize?: number;
  bidPrice?: number;
  bidSize?: number;
  lastPrice?: number;
  lastSize?: number;
  mark?: number;
  quoteTime?: MillisecondsSinceEpoch;
  totalVolume?: number;
  tradeTime?: MillisecondsSinceEpoch;
}

export interface EquityReferenceData {
  cusip?: string;
  description?: string;
  exchange?: string;
  exchangeName?: string;
  fsiDesc?: string;
  htbQuantity?: number;
  htbRate?: number;
  isHardToBorrow?: boolean;
  isShortable?: boolean;
  otcMarketTier?: string;
}

export interface EquityRegularData {
  regularMarketLastPrice?: number;
  regularMarketLastSize?: number;
  regularMarketNetChange?: number;
  regularMarketPercentChange?: number;
  regularMarketTradeTime?: MillisecondsSinceEpoch;
}

export interface OptionQuote extends BaseQuote {
  assetMainType: "OPTION";
  quote?: OptionQuoteData;
  fundamental?: OptionFundamentalData;
  reference?: OptionReferenceData;
}

export interface OptionQuoteData {
  "52WeekHigh"?: number;
  "52WeekLow"?: number;
  askPrice?: number;
  askSize?: number;
  askTime?: MillisecondsSinceEpoch;
  bidPrice?: number;
  bidSize?: number;
  bidTime?: MillisecondsSinceEpoch;
  closePrice?: number;
  delta?: number;
  gamma?: number;
  highPrice?: number;
  impliedYield?: number;
  indAskPrice?: number;
  indBidPrice?: number;
  indQuoteTime?: MillisecondsSinceEpoch;
  lastPrice?: number;
  lastSize?: number;
  lowPrice?: number;
  mark?: number;
  markChange?: number;
  markPercentChange?: number;
  moneyIntrinsicValue?: number;
  netChange?: number;
  netPercentChange?: number;
  openInterest?: number;
  openPrice?: number;
  quoteTime?: MillisecondsSinceEpoch;
  rho?: number;
  securityStatus?: string;
  theoreticalOptionValue?: number;
  theta?: number;
  timeValue?: number;
  totalVolume?: number;
  tradeTime?: MillisecondsSinceEpoch;
  underlyingPrice?: number;
  vega?: number;
  volatility?: number;
}

export interface OptionFundamentalData {
  delta?: number;
  gamma?: number;
  impliedVolatility?: number;
  rho?: number;
  theoreticalOptionValue?: number;
  theta?: number;
  timeValue?: number;
  vega?: number;
}

export interface OptionReferenceData {
  contractType?: "C" | "P" | "CALL" | "PUT";
  cusip?: string;
  daysToExpiration?: number;
  deliverables?: string;
  description?: string;
  exchange?: string;
  exchangeName?: string;
  exerciseType?: "A" | "E" | "American" | "European";
  expirationDay?: number;
  expirationMonth?: number;
  expirationType?: string;
  expirationYear?: number;
  isPennyPilot?: boolean;
  lastTradingDay?: number;
  multiplier?: number;
  settlementType?: string;
  strikePrice?: number;
  underlying?: string;
}

export interface IndexQuote extends BaseQuote {
  assetMainType: "INDEX";
  quote?: IndexQuoteData;
  reference?: IndexReferenceData;
}

export interface IndexQuoteData {
  "52WeekHigh"?: number;
  "52WeekLow"?: number;
  closePrice?: number;
  highPrice?: number;
  lastPrice?: number;
  lowPrice?: number;
  netChange?: number;
  netPercentChange?: number;
  openPrice?: number;
  securityStatus?: string;
  totalVolume?: number;
  tradeTime?: MillisecondsSinceEpoch;
}

export interface IndexReferenceData {
  description?: string;
  exchange?: string;
  exchangeName?: string;
}

export interface MutualFundQuote extends BaseQuote {
  assetMainType: "MUTUAL_FUND";
  fundamental?: MutualFundFundamentalData;
  quote?: MutualFundQuoteData;
  reference?: MutualFundReferenceData;
}

export interface MutualFundQuoteData {
  "52WeekHigh"?: number;
  "52WeekLow"?: number;
  closePrice?: number;
  nAV?: number;
  netChange?: number;
  netPercentChange?: number;
  securityStatus?: string;
  totalVolume?: number;
  tradeTime?: MillisecondsSinceEpoch;
}

export interface MutualFundFundamentalData {
  avg10DaysVolume?: number;
  avg1YearVolume?: number;
  divAmount?: number;
  divExDate?: ISODate;
  divFreq?: number;
  divPayAmount?: number;
  divPayDate?: ISODate;
  divYield?: number;
  eps?: number;
  fundLeverageFactor?: number;
  peRatio?: number;
}

export interface MutualFundReferenceData {
  cusip?: string;
  description?: string;
  exchange?: string;
  exchangeName?: string;
}

export interface FutureQuote extends BaseQuote {
  assetMainType: "FUTURE";
  quote?: FutureQuoteData;
  reference?: FutureReferenceData;
}

export interface FutureQuoteData {
  askMICId?: string;
  askPrice?: number;
  askSize?: number;
  askTime?: MillisecondsSinceEpoch;
  bidMICId?: string;
  bidPrice?: number;
  bidSize?: number;
  bidTime?: MillisecondsSinceEpoch;
  closePrice?: number;
  highPrice?: number;
  lastMICId?: string;
  lastPrice?: number;
  lastSize?: number;
  lowPrice?: number;
  mark?: number;
  netChange?: number;
  netPercentChange?: number;
  openInterest?: number;
  openPrice?: number;
  quoteTime?: MillisecondsSinceEpoch;
  securityStatus?: string;
  tick?: number;
  tickAmount?: number;
  totalVolume?: number;
  tradeTime?: MillisecondsSinceEpoch;
}

export interface FutureReferenceData {
  activeContract?: boolean;
  contractType?: string;
  description?: string;
  exchange?: string;
  exchangeName?: string;
  expirationDay?: number;
  expirationMonth?: number;
  expirationYear?: number;
  futureActiveSymbol?: string;
  futureExpirationDate?: MillisecondsSinceEpoch;
  futureIsActive?: boolean;
  futureMultiplier?: number;
  futurePriceFormat?: string;
  futureSettlementPrice?: number;
  futureTradingHours?: string;
  product?: string;
}

export interface FutureOptionQuote extends BaseQuote {
  assetMainType: "FUTURE_OPTION";
  quote?: FutureOptionQuoteData;
  reference?: FutureOptionReferenceData;
}

export interface FutureOptionQuoteData extends OptionQuoteData {
  tick?: number;
  tickAmount?: number;
}

export interface FutureOptionReferenceData extends OptionReferenceData {
  futureActiveSymbol?: string;
  futureExpirationDate?: MillisecondsSinceEpoch;
  futureIsActive?: boolean;
  futureMultiplier?: number;
  futurePriceFormat?: string;
  product?: string;
}

export interface ForexQuote extends BaseQuote {
  assetMainType: "FOREX";
  quote?: ForexQuoteData;
  reference?: ForexReferenceData;
}

export interface ForexQuoteData {
  askPrice?: number;
  askSize?: number;
  bidPrice?: number;
  bidSize?: number;
  closePrice?: number;
  highPrice?: number;
  lastPrice?: number;
  lowPrice?: number;
  mark?: number;
  netChange?: number;
  netPercentChange?: number;
  openPrice?: number;
  quoteTime?: MillisecondsSinceEpoch;
  securityStatus?: string;
  tick?: number;
  tickAmount?: number;
  totalVolume?: number;
  tradeTime?: MillisecondsSinceEpoch;
}

export interface ForexReferenceData {
  description?: string;
  exchange?: string;
  exchangeName?: string;
  isTradable?: boolean;
  marketMaker?: string;
  product?: string;
  tradingHours?: string;
}

export type OptionContractType = "CALL" | "PUT" | "ALL";
export type OptionStrategy =
  | "SINGLE"
  | "ANALYTICAL"
  | "COVERED"
  | "VERTICAL"
  | "CALENDAR"
  | "STRANGLE"
  | "STRADDLE"
  | "BUTTERFLY"
  | "CONDOR"
  | "DIAGONAL"
  | "COLLAR"
  | "ROLL";
export type OptionRange = "ITM" | "NTM" | "OTM" | "SAK" | "SBK" | "SNK" | "ALL";
export type OptionMonth =
  | "JAN"
  | "FEB"
  | "MAR"
  | "APR"
  | "MAY"
  | "JUN"
  | "JUL"
  | "AUG"
  | "SEP"
  | "OCT"
  | "NOV"
  | "DEC"
  | "ALL";
export type OptionType = "S" | "NS" | "ALL";

export interface OptionChainResponse {
  symbol: string;
  status?: string;
  underlying?: OptionChainUnderlying;
  strategy?: OptionStrategy;
  interval?: number;
  isDelayed?: boolean;
  isIndex?: boolean;
  interestRate?: number;
  underlyingPrice?: number;
  volatility?: number;
  daysToExpiration?: number;
  numberOfContracts?: number;
  callExpDateMap?: OptionExpirationDateMap;
  putExpDateMap?: OptionExpirationDateMap;
}

export interface OptionChainUnderlying {
  symbol?: string;
  description?: string;
  change?: number;
  percentChange?: number;
  close?: number;
  quoteTime?: number;
  tradeTime?: number;
  bid?: number;
  ask?: number;
  last?: number;
  mark?: number;
  markChange?: number;
  markPercentChange?: number;
  bidSize?: number;
  askSize?: number;
  highPrice?: number;
  lowPrice?: number;
  openPrice?: number;
  totalVolume?: number;
  exchangeName?: string;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  delayed?: boolean;
}

export interface OptionExpirationDateMap {
  [expirationDateAndDays: string]: OptionStrikePriceMap;
}

export interface OptionStrikePriceMap {
  [strikePrice: string]: OptionContract[];
}

export interface OptionContract {
  putCall?: "PUT" | "CALL";
  symbol?: string;
  description?: string;
  exchangeName?: string;
  bid?: number;
  ask?: number;
  last?: number;
  mark?: number;
  bidSize?: number;
  askSize?: number;
  bidAskSize?: string;
  lastSize?: number;
  highPrice?: number;
  lowPrice?: number;
  openPrice?: number;
  closePrice?: number;
  totalVolume?: number;
  tradeDate?: ISODateTime;
  tradeTimeInLong?: MillisecondsSinceEpoch;
  quoteTimeInLong?: MillisecondsSinceEpoch;
  netChange?: number;
  volatility?: number;
  delta?: number;
  gamma?: number;
  theta?: number;
  vega?: number;
  rho?: number;
  openInterest?: number;
  timeValue?: number;
  theoreticalOptionValue?: number;
  theoreticalVolatility?: number;
  optionDeliverablesList?: OptionDeliverable[];
  strikePrice?: number;
  expirationDate?: ISODateTime;
  daysToExpiration?: number;
  expirationType?: string;
  lastTradingDay?: number;
  multiplier?: number;
  settlementType?: string;
  deliverableNote?: string;
  isIndexOption?: boolean;
  percentChange?: number;
  markChange?: number;
  markPercentChange?: number;
  intrinsicValue?: number;
  extrinsicValue?: number;
  optionRoot?: string;
  exerciseType?: "A" | "E";
  high52Week?: number;
  low52Week?: number;
  nonStandard?: boolean;
  inTheMoney?: boolean;
  mini?: boolean;
  pennyPilot?: boolean;
}

export interface OptionDeliverable {
  symbol?: string;
  deliverableUnits?: number;
  currencyType?: string;
  assetType?: string;
}

export interface OptionExpirationChainResponse {
  expirationList: OptionExpiration[];
}

export interface OptionExpiration {
  expirationDate: ISODate;
  daysToExpiration: number;
  expirationType?: string;
  settlementType?: string;
  optionRoots?: string;
  standard?: boolean;
}

export type PriceHistoryPeriodType = "day" | "month" | "year" | "ytd";
export type PriceHistoryFrequencyType = "minute" | "daily" | "weekly" | "monthly";

export interface PriceHistoryResponse {
  candles: PriceHistoryCandle[];
  empty: boolean;
  previousClose?: number;
  previousCloseDate?: MillisecondsSinceEpoch;
  symbol?: string;
}

export interface PriceHistoryCandle {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  datetime: MillisecondsSinceEpoch;
}

export type MoversIndex = "$DJI" | "$COMPX" | "$SPX" | "NYSE" | "NASDAQ" | "OTCBB" | "INDEX_ALL" | "EQUITY_ALL" | "OPTION_ALL" | "OPTION_PUT" | "OPTION_CALL";
export type MoversSort = "VOLUME" | "TRADES" | "PERCENT_CHANGE_UP" | "PERCENT_CHANGE_DOWN";
export type MoversFrequency = 0 | 1 | 5 | 10 | 30 | 60;

export interface MoversResponse {
  screeners: Mover[];
}

export interface Mover {
  symbol: string;
  description?: string;
  lastPrice?: number;
  netChange?: number;
  marketShare?: number;
  totalVolume?: number;
  trades?: number;
}

export type Market =
  | "equity"
  | "option"
  | "bond"
  | "future"
  | "forex";

export interface MarketHoursResponse {
  equity?: MarketHoursProduct;
  option?: MarketHoursProduct;
  bond?: MarketHoursProduct;
  future?: MarketHoursProduct;
  forex?: MarketHoursProduct;
}

export interface SingleMarketHoursResponse {
  [market: string]: MarketHoursProduct;
}

export interface MarketHoursProduct {
  date?: ISODate;
  marketType?: Market;
  product?: string;
  productName?: string;
  isOpen?: boolean;
  sessionHours?: MarketSessionHours;
}

export interface MarketSessionHours {
  preMarket?: MarketSession[];
  regularMarket?: MarketSession[];
  postMarket?: MarketSession[];
  outcryMarket?: MarketSession[];
  electronicMarket?: MarketSession[];
}

export interface MarketSession {
  start: ISODateTime;
  end: ISODateTime;
}

export type InstrumentProjection =
  | "symbol-search"
  | "symbol-regex"
  | "desc-search"
  | "desc-regex"
  | "search"
  | "fundamental";

export interface InstrumentsResponse {
  instruments: Instrument[];
}

export interface InstrumentResponse {
  instrument: Instrument;
}

export type Instrument =
  | SearchInstrument
  | FundamentalInstrument
  | BondInstrument;

export interface SearchInstrument {
  cusip?: string;
  symbol: string;
  description?: string;
  exchange?: string;
  assetType?: string;
}

export interface FundamentalInstrument extends SearchInstrument {
  fundamental?: InstrumentFundamental;
}

export interface InstrumentFundamental {
  high52?: number;
  low52?: number;
  dividendAmount?: number;
  dividendYield?: number;
  dividendDate?: ISODate;
  peRatio?: number;
  pegRatio?: number;
  pbRatio?: number;
  prRatio?: number;
  pcfRatio?: number;
  grossMarginTTM?: number;
  grossMarginMRQ?: number;
  netProfitMarginTTM?: number;
  netProfitMarginMRQ?: number;
  operatingMarginTTM?: number;
  operatingMarginMRQ?: number;
  returnOnEquity?: number;
  returnOnAssets?: number;
  returnOnInvestment?: number;
  quickRatio?: number;
  currentRatio?: number;
  interestCoverage?: number;
  totalDebtToCapital?: number;
  ltDebtToEquity?: number;
  totalDebtToEquity?: number;
  epsTTM?: number;
  epsChangePercentTTM?: number;
  epsChangeYear?: number;
  epsChange?: number;
  revChangeYear?: number;
  revChangeTTM?: number;
  revChangeIn?: number;
  sharesOutstanding?: number;
  marketCapFloat?: number;
  marketCap?: number;
  bookValuePerShare?: number;
  shortIntToFloat?: number;
  shortIntDayToCover?: number;
  divGrowthRate3Year?: number;
  dividendPayAmount?: number;
  dividendPayDate?: ISODate;
  beta?: number;
  vol1DayAvg?: number;
  vol10DayAvg?: number;
  vol3MonthAvg?: number;
}

export interface BondInstrument {
  cusip?: string;
  symbol?: string;
  description?: string;
  exchange?: string;
  assetType?: "BOND" | string;
  bondPrice?: number;
  maturityDate?: ISODate;
  variableRate?: number;
  factor?: number;
}
