export type ISODate = string;
export type ISODateTime = string;
export type MillisecondsSinceEpoch = number;

export interface SchwabApiErrorBody {
  message?: string;
  errors?: SchwabApiErrorDetail[];
}

export interface SchwabApiErrorDetail {
  id?: string;
  status?: string;
  title?: string;
  detail?: string;
  source?: {
    pointer?: string;
    parameter?: string;
    header?: string;
  };
}

export interface SchwabApiError {
  status: number;
  statusText: string;
  url: string;
  body?: SchwabApiErrorBody | Record<string, unknown> | string | undefined;
}

export interface PagedRequest {
  maxResults?: number;
}

export type MaybeArray<T> = T | T[];
