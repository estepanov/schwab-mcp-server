export interface SchwabOAuthTokenResponse {
  access_token: string;
  refresh_token?: string;
  id_token?: string;
  token_type: "Bearer" | string;
  expires_in: number;
  scope?: string;
}

export interface SchwabOAuthErrorResponse {
  error: string;
  error_description?: string;
  error_uri?: string;
}

export interface StoredSchwabTokenSet {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer" | string;
  scope?: string | undefined;
  idToken?: string | undefined;
  createdAt: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}

export interface AuthStatus {
  configured: boolean;
  authenticated: boolean;
  tokenPath: string;
  accessTokenExpiresAt?: string | undefined;
  refreshTokenExpiresAt?: string | undefined;
  needsReauthorization: boolean;
}

export interface AuthUrlResult {
  authorizationUrl: string;
  redirectUri: string;
}

export interface AuthLoginResult extends AuthStatus {
  message: string;
}
