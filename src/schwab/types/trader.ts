import type { ISODate, ISODateTime, MillisecondsSinceEpoch } from "./common.js";

export interface AccountNumberHash {
  accountNumber: string;
  hashValue: string;
}

export type AccountNumbersResponse = AccountNumberHash[];

export type AccountsResponse = Account[];

export interface AccountResponse {
  securitiesAccount: SecuritiesAccount;
  aggregatedBalance?: AggregatedBalance;
}

export interface Account {
  securitiesAccount: SecuritiesAccount;
  aggregatedBalance?: AggregatedBalance;
}

export type SecuritiesAccount =
  | CashAccount
  | MarginAccount;

export interface BaseSecuritiesAccount {
  type: "CASH" | "MARGIN";
  accountNumber?: string;
  roundTrips?: number;
  isDayTrader?: boolean;
  isClosingOnlyRestricted?: boolean;
  pfcbFlag?: boolean;
  positions?: Position[];
  initialBalances?: InitialBalance;
  currentBalances?: CurrentBalance;
  projectedBalances?: ProjectedBalance;
}

export interface CashAccount extends BaseSecuritiesAccount {
  type: "CASH";
}

export interface MarginAccount extends BaseSecuritiesAccount {
  type: "MARGIN";
}

export interface AggregatedBalance {
  currentLiquidationValue?: number;
  liquidationValue?: number;
}

export interface InitialBalance {
  accruedInterest?: number;
  availableFundsNonMarginableTrade?: number;
  bondValue?: number;
  buyingPower?: number;
  cashBalance?: number;
  cashAvailableForTrading?: number;
  cashReceipts?: number;
  dayTradingBuyingPower?: number;
  dayTradingBuyingPowerCall?: number;
  dayTradingEquityCall?: number;
  equity?: number;
  equityPercentage?: number;
  liquidationValue?: number;
  longMarginValue?: number;
  longOptionMarketValue?: number;
  longStockValue?: number;
  maintenanceCall?: number;
  maintenanceRequirement?: number;
  margin?: number;
  marginEquity?: number;
  moneyMarketFund?: number;
  mutualFundValue?: number;
  pendingDeposits?: number;
  regTCall?: number;
  shortBalance?: number;
  shortMarginValue?: number;
  shortOptionMarketValue?: number;
  shortStockValue?: number;
  totalCash?: number;
  isInCall?: boolean;
  unsettledCash?: number;
}

export interface CurrentBalance extends InitialBalance {
  availableFunds?: number;
  availableFundsNonMarginableTrade?: number;
  buyingPowerNonMarginableTrade?: number;
  cashCall?: number;
  cashDebitCallValue?: number;
  cashAvailableForWithdrawal?: number;
  cashAvailableForTrading?: number;
  cashBalance?: number;
  cashReceipts?: number;
  longMarketValue?: number;
  marginBalance?: number;
  savings?: number;
  shortMarketValue?: number;
  stockBuyingPower?: number;
  optionBuyingPower?: number;
  forexCashBalance?: number;
  pendingDeposits?: number;
}

export interface ProjectedBalance {
  availableFunds?: number;
  availableFundsNonMarginableTrade?: number;
  buyingPower?: number;
  dayTradingBuyingPower?: number;
  dayTradingBuyingPowerCall?: number;
  maintenanceCall?: number;
  regTCall?: number;
  stockBuyingPower?: number;
  isInCall?: boolean;
}

export interface Position {
  shortQuantity?: number;
  averagePrice?: number;
  currentDayProfitLoss?: number;
  currentDayProfitLossPercentage?: number;
  longQuantity?: number;
  settledLongQuantity?: number;
  settledShortQuantity?: number;
  agedQuantity?: number;
  instrument: AccountInstrument;
  marketValue?: number;
  maintenanceRequirement?: number;
  averageLongPrice?: number;
  averageShortPrice?: number;
  taxLotAverageLongPrice?: number;
  taxLotAverageShortPrice?: number;
  longOpenProfitLoss?: number;
  shortOpenProfitLoss?: number;
  previousSessionLongQuantity?: number;
  previousSessionShortQuantity?: number;
}

export type AccountInstrument =
  | EquityInstrument
  | FixedIncomeInstrument
  | MutualFundInstrument
  | CashEquivalentInstrument
  | OptionInstrument
  | ForexInstrument
  | ProductInstrument;

export interface BaseAccountInstrument {
  assetType:
    | "EQUITY"
    | "FIXED_INCOME"
    | "MUTUAL_FUND"
    | "CASH_EQUIVALENT"
    | "OPTION"
    | "FOREX"
    | "FUTURE"
    | "FUTURE_OPTION"
    | "INDEX"
    | "COLLECTIVE_INVESTMENT";
  cusip?: string;
  symbol?: string;
  description?: string;
  instrumentId?: number;
  netChange?: number;
}

export interface EquityInstrument extends BaseAccountInstrument {
  assetType: "EQUITY";
  type?: "COMMON_STOCK" | "PREFERRED_STOCK" | "DEPOSITORY_RECEIPT" | "PREFERRED_DEPOSITORY_RECEIPT" | "RESTRICTED_STOCK" | "COMPONENT_UNIT" | "RIGHT" | "WARRANT" | string;
}

export interface FixedIncomeInstrument extends BaseAccountInstrument {
  assetType: "FIXED_INCOME";
  maturityDate?: ISODate;
  factor?: number;
  multiplier?: number;
  variableRate?: number;
}

export interface MutualFundInstrument extends BaseAccountInstrument {
  assetType: "MUTUAL_FUND";
  type?: "OPEN_END_NON_TAXABLE" | "OPEN_END_TAXABLE" | "NO_LOAD_NON_TAXABLE" | "NO_LOAD_TAXABLE" | string;
}

export interface CashEquivalentInstrument extends BaseAccountInstrument {
  assetType: "CASH_EQUIVALENT";
  type?: "SAVINGS" | "MONEY_MARKET_FUND" | string;
}

export interface OptionInstrument extends BaseAccountInstrument {
  assetType: "OPTION";
  putCall?: "PUT" | "CALL";
  underlyingSymbol?: string;
  optionMultiplier?: number;
  optionDeliverables?: OptionDeliverable[];
}

export interface ForexInstrument extends BaseAccountInstrument {
  assetType: "FOREX";
  baseCurrency?: CurrencyType;
  counterCurrency?: CurrencyType;
}

export interface ProductInstrument extends BaseAccountInstrument {
  assetType: "FUTURE" | "FUTURE_OPTION" | "INDEX" | "COLLECTIVE_INVESTMENT";
  type?: string;
  multiplier?: number;
  expirationDate?: ISODate;
  activeContract?: boolean;
}

export interface OptionDeliverable {
  symbol?: string;
  deliverableUnits?: number;
  currencyType?: CurrencyType;
  assetType?: string;
}

export type CurrencyType = "USD" | "CAD" | "EUR" | "JPY" | string;

export type OrdersResponse = Order[];

export interface Order {
  session?: OrderSession;
  duration?: OrderDuration;
  orderType?: OrderType;
  cancelTime?: ISODateTime;
  complexOrderStrategyType?: ComplexOrderStrategyType;
  quantity?: number;
  filledQuantity?: number;
  remainingQuantity?: number;
  requestedDestination?: RequestedDestination;
  destinationLinkName?: string;
  releaseTime?: ISODateTime;
  stopPrice?: number;
  stopPriceLinkBasis?: StopPriceLinkBasis;
  stopPriceLinkType?: StopPriceLinkType;
  stopPriceOffset?: number;
  stopType?: StopType;
  priceLinkBasis?: PriceLinkBasis;
  priceLinkType?: PriceLinkType;
  price?: number;
  taxLotMethod?: TaxLotMethod;
  orderLegCollection?: OrderLeg[];
  activationPrice?: number;
  specialInstruction?: SpecialInstruction;
  orderStrategyType?: OrderStrategyType;
  orderId?: number;
  cancelable?: boolean;
  editable?: boolean;
  status?: OrderStatus;
  enteredTime?: ISODateTime;
  closeTime?: ISODateTime;
  tag?: string;
  accountNumber?: number;
  orderActivityCollection?: OrderActivity[];
  replacingOrderCollection?: Order[];
  childOrderStrategies?: Order[];
  statusDescription?: string;
}

export type OrderSession = "NORMAL" | "AM" | "PM" | "SEAMLESS";
export type OrderDuration = "DAY" | "GOOD_TILL_CANCEL" | "FILL_OR_KILL" | "IMMEDIATE_OR_CANCEL" | "END_OF_WEEK" | "END_OF_MONTH" | "NEXT_END_OF_MONTH" | "UNKNOWN";
export type OrderType = "MARKET" | "LIMIT" | "STOP" | "STOP_LIMIT" | "TRAILING_STOP" | "CABINET" | "NON_MARKETABLE" | "MARKET_ON_CLOSE" | "EXERCISE" | "TRAILING_STOP_LIMIT" | "NET_DEBIT" | "NET_CREDIT" | "NET_ZERO" | "LIMIT_ON_CLOSE" | "UNKNOWN";
export type ComplexOrderStrategyType = "NONE" | "COVERED" | "VERTICAL" | "BACK_RATIO" | "CALENDAR" | "DIAGONAL" | "STRADDLE" | "STRANGLE" | "COLLAR_SYNTHETIC" | "BUTTERFLY" | "CONDOR" | "IRON_CONDOR" | "VERTICAL_ROLL" | "COLLAR_WITH_STOCK" | "DOUBLE_DIAGONAL" | "UNBALANCED_BUTTERFLY" | "UNBALANCED_CONDOR" | "UNBALANCED_IRON_CONDOR" | "UNBALANCED_VERTICAL_ROLL" | "CUSTOM";
export type RequestedDestination = "INET" | "ECN_ARCA" | "CBOE" | "AMEX" | "PHLX" | "ISE" | "BOX" | "NYSE" | "NASDAQ" | "BATS" | "C2" | "AUTO";
export type StopPriceLinkBasis = "MANUAL" | "BASE" | "TRIGGER" | "LAST" | "BID" | "ASK" | "ASK_BID" | "MARK" | "AVERAGE";
export type StopPriceLinkType = "VALUE" | "PERCENT" | "TICK";
export type StopType = "STANDARD" | "BID" | "ASK" | "LAST" | "MARK";
export type PriceLinkBasis = "MANUAL" | "BASE" | "TRIGGER" | "LAST" | "BID" | "ASK" | "ASK_BID" | "MARK" | "AVERAGE";
export type PriceLinkType = "VALUE" | "PERCENT" | "TICK";
export type TaxLotMethod = "FIFO" | "LIFO" | "HIGH_COST" | "LOW_COST" | "AVERAGE_COST" | "SPECIFIC_LOT" | "LOSS_HARVESTER";
export type SpecialInstruction = "ALL_OR_NONE" | "DO_NOT_REDUCE" | "ALL_OR_NONE_DO_NOT_REDUCE";
export type OrderStrategyType = "SINGLE" | "OCO" | "TRIGGER";
export type OrderStatus = "AWAITING_PARENT_ORDER" | "AWAITING_CONDITION" | "AWAITING_STOP_CONDITION" | "AWAITING_MANUAL_REVIEW" | "ACCEPTED" | "AWAITING_UR_OUT" | "PENDING_ACTIVATION" | "QUEUED" | "WORKING" | "REJECTED" | "PENDING_CANCEL" | "CANCELED" | "PENDING_REPLACE" | "REPLACED" | "FILLED" | "EXPIRED" | "NEW" | "AWAITING_RELEASE_TIME" | "PENDING_ACKNOWLEDGEMENT" | "PENDING_RECALL" | "UNKNOWN";

export interface OrderLeg {
  orderLegType?: "EQUITY" | "OPTION" | "INDEX" | "MUTUAL_FUND" | "CASH_EQUIVALENT" | "FIXED_INCOME" | "CURRENCY";
  legId?: number;
  instrument?: AccountInstrument;
  instruction?: OrderInstruction;
  positionEffect?: "OPENING" | "CLOSING" | "AUTOMATIC";
  quantity?: number;
  quantityType?: "ALL_SHARES" | "DOLLARS" | "SHARES";
  divCapGains?: "REINVEST" | "PAYOUT";
  toSymbol?: string;
}

export type OrderInstruction = "BUY" | "SELL" | "BUY_TO_COVER" | "SELL_SHORT" | "BUY_TO_OPEN" | "BUY_TO_CLOSE" | "SELL_TO_OPEN" | "SELL_TO_CLOSE" | "EXCHANGE";

export interface OrderActivity {
  activityType?: "EXECUTION" | "ORDER_ACTION";
  executionType?: "FILL";
  quantity?: number;
  orderRemainingQuantity?: number;
  executionLegs?: ExecutionLeg[];
}

export interface ExecutionLeg {
  legId?: number;
  price?: number;
  quantity?: number;
  mismarkedQuantity?: number;
  instrumentId?: number;
  time?: ISODateTime;
}

export type TransactionsResponse = Transaction[];

export interface Transaction {
  activityId?: number;
  time?: ISODateTime;
  user?: UserDetails;
  description?: string;
  accountNumber?: string;
  type?: TransactionType;
  status?: TransactionStatus;
  subAccount?: SubAccount;
  tradeDate?: ISODate;
  positionId?: number;
  orderId?: number;
  netAmount?: number;
  activityType?: ActivityType;
  transferItems?: TransferItem[];
}

export type TransactionType = "TRADE" | "RECEIVE_AND_DELIVER" | "DIVIDEND_OR_INTEREST" | "ACH_RECEIPT" | "ACH_DISBURSEMENT" | "CASH_RECEIPT" | "CASH_DISBURSEMENT" | "ELECTRONIC_FUND" | "WIRE_OUT" | "WIRE_IN" | "JOURNAL" | "MEMORANDUM" | "MARGIN_CALL" | "MONEY_MARKET" | "SMA_ADJUSTMENT";
export type TransactionStatus = "VALID" | "INVALID" | "PENDING" | "UNKNOWN";
export type SubAccount = "CASH" | "MARGIN" | "SHORT" | "DIV" | "INCOME" | "UNKNOWN";
export type ActivityType = "ACTIVITY_CORRECTION" | "EXECUTION" | "ORDER_ACTION" | "TRANSFER" | "UNKNOWN";

export interface UserDetails {
  cdDomainId?: string;
  login?: string;
  type?: "ADVISOR_USER" | "BROKER_USER" | "CLIENT_USER" | "SYSTEM_USER" | "UNKNOWN";
  userId?: number;
  systemUserName?: string;
  firstName?: string;
  lastName?: string;
  brokerRepCode?: string;
}

export interface TransferItem {
  instrument?: AccountInstrument;
  amount?: number;
  cost?: number;
  price?: number;
  feeType?: string;
  positionEffect?: "OPENING" | "CLOSING" | "AUTOMATIC";
}

export interface UserPreferenceResponse {
  accounts?: UserPreferenceAccount[];
  streamerInfo?: StreamerInfo[];
  offers?: Offer[];
}

export interface UserPreferenceAccount {
  accountNumber?: string;
  primaryAccount?: boolean;
  type?: "BROKERAGE" | "IRA" | "UNKNOWN" | string;
  nickName?: string;
  accountColor?: string;
  displayAcctId?: string;
  autoPositionEffect?: boolean;
}

export interface StreamerInfo {
  streamerSocketUrl?: string;
  schwabClientCustomerId?: string;
  schwabClientCorrelId?: string;
  schwabClientChannel?: string;
  schwabClientFunctionId?: string;
}

export interface Offer {
  level2Permissions?: boolean;
  mktDataPermission?: string;
}
