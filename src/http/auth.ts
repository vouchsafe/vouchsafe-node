import { Supplier } from './utils/supplier';
import { VouchsafeApiError } from './errors/throwable-error';

/**
 * A pluggable request-auth override (FSDK-429), matching Fern's own `core.AuthProvider` shape
 * exactly. Implement this to compute auth headers per-request — e.g. refreshing a short-lived
 * token — instead of the SDK's default credential resolution.
 */
export interface AuthRequest {
  headers: Record<string, string>;
}

export interface AuthProvider {
  getAuthRequest(arg?: { endpointMetadata?: Record<string, unknown> }): Promise<AuthRequest>;
}

export function isAuthProvider(value: unknown): value is AuthProvider {
  return (
    typeof value === 'object' &&
    value !== null &&
    'getAuthRequest' in value &&
    typeof (value as { getAuthRequest?: unknown }).getAuthRequest === 'function'
  );
}

/**
 * A credential an operation cannot be called without. As in Fern's own providers, a request that
 * would go out unauthenticated fails here with a message naming the option instead of reaching the
 * server and coming back as a 401.
 */
export function requireCredential<T>(value: T | null | undefined, message: string): T {
  if (value === undefined || value === null) {
    throw new VouchsafeApiError({ message });
  }
  return value;
}

/** Disables auth entirely — every request goes out with no auth header at all. */
export class NoOpAuthProvider implements AuthProvider {
  public getAuthRequest(): Promise<AuthRequest> {
    return Promise.resolve({ headers: {} });
  }
}

/**
 * The plain-object forms of the OAuth `auth` override, matching Fern's `OAuthAuthProvider.AuthOptions`:
 * client credentials to mint a token with, or a ready token.
 */
export type OAuthAuthOverride =
  | { clientId?: Supplier<string> | undefined; clientSecret?: Supplier<string> | undefined }
  | { token: Supplier<string> };

/** What an `auth` override changes about one request: headers to send as they are, or credentials for the token request. */
export interface OAuthOverride {
  headers?: Record<string, string>;
  credentials?: { clientId: string; clientSecret: string };
}

/**
 * Resolves `BaseClientOptions.auth` (or an injected `authProvider`) for an OAuth request, in the order
 * Fern's own providers use: `false` sends no auth header, a function or `AuthProvider` computes the
 * headers, `{ token }` sends that bearer token, and client credentials replace the configured ones for
 * the token request. `undefined` means nothing overrides and the SDK's default OAuth flow applies.
 */
export async function resolveOAuthAuthOverride(
  config:
    | {
        auth?: false | AuthProvider['getAuthRequest'] | AuthProvider | OAuthAuthOverride;
        authProvider?: AuthProvider;
      }
    | undefined,
): Promise<OAuthOverride | undefined> {
  const auth = config?.auth;
  if (auth === false) {
    return { headers: {} };
  }
  if (typeof auth === 'function') {
    return { headers: (await auth()).headers };
  }
  if (isAuthProvider(auth)) {
    return { headers: (await auth.getAuthRequest()).headers };
  }
  if (auth !== undefined && 'token' in auth) {
    return { headers: { Authorization: `Bearer ${await Supplier.get(auth.token)}` } };
  }
  if (auth !== undefined && 'clientId' in auth) {
    const clientId = await Supplier.get(auth.clientId);
    const clientSecret = await Supplier.get(auth.clientSecret);
    if (clientId !== undefined && clientSecret !== undefined) {
      return { credentials: { clientId, clientSecret } };
    }
  }
  if (isAuthProvider(config?.authProvider)) {
    return { headers: (await config.authProvider.getAuthRequest()).headers };
  }
  return undefined;
}
