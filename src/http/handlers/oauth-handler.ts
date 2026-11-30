import { Request } from '../transport/request';
import { HttpResponse, RequestHandler } from '../types';
import { OAuthTokenManager } from '../oauth/token-manager';
import { SerializationStyle } from '../serialization/base-serializer';
import { resolveOAuthAuthOverride } from '../auth';

/**
 * Request handler that manages OAuth 2.0 authentication.
 * Automatically adds access tokens to requests and handles token retrieval.
 */
export class OAuthHandler implements RequestHandler {
  /** Next handler in the chain */
  next?: RequestHandler;

  /**
   * Handles a standard HTTP request with OAuth authentication.
   * Manages access tokens and adds Authorization headers.
   * @template T - The expected response data type
   * @param request - The HTTP request to process
   * @returns A promise that resolves to the HTTP response
   * @throws Error if no next handler is set
   */
  async handle<T>(request: Request): Promise<HttpResponse<T>> {
    if (!this.next) {
      throw new Error(`No next handler set in OAuthHandler`);
    }

    if (await this.applyAuthOverride(request)) {
      return this.next.handle<T>(request);
    }

    if (!!request.config.accessToken) {
      this.addAccessTokenHeader(request, request.config.accessToken);
      return this.next.handle<T>(request);
    }

    if (!request.config.clientId || !request.config.clientSecret) {
      return this.next.handle<T>(request);
    }

    await this.manageToken(request);

    return this.next.handle<T>(request);
  }

  /**
   * Handles a streaming HTTP request with OAuth authentication.
   * @template T - The expected response data type for each chunk
   * @param request - The HTTP request to process
   * @returns An async generator that yields HTTP responses
   * @throws Error if no next handler is set
   */
  async *stream<T>(request: Request): AsyncGenerator<HttpResponse<T>> {
    if (!this.next) {
      throw new Error(`No next handler set in OAuthHandler`);
    }

    if (!(await this.applyAuthOverride(request))) {
      await this.manageToken(request);
    }

    yield* this.next.stream<T>(request);
  }

  /**
   * Applies `BaseClientOptions.auth` (or an injected `authProvider`) to this request. Returns true when
   * it supplied the auth headers, so the default token flow is skipped; client credentials only replace
   * the ones the token request uses, on this request's own config.
   */
  private async applyAuthOverride(request: Request): Promise<boolean> {
    const override = await resolveOAuthAuthOverride(request.config);
    if (override?.headers) {
      for (const [key, value] of Object.entries(override.headers)) {
        request.addHeaderParam(key, {
          key,
          value,
          explode: false,
          encode: false,
          style: SerializationStyle.SIMPLE,
          isLimit: false,
          isOffset: false,
          isCursor: false,
        });
      }
      return true;
    }
    if (override?.credentials) {
      // The spread of a config union is not the union to the compiler; the credentials keep its client-credential member.
      request.config = { ...request.config, ...override.credentials } as typeof request.config;
    }
    return false;
  }

  /**
   * Retrieves an access token for the required scopes and adds it to the request.
   * @param request - The HTTP request to add the token to
   */
  private async manageToken(request: Request): Promise<void> {
    if (!request.scopes) {
      return;
    }

    const token = await request.tokenManager.getToken(request.scopes, request.config);

    if (token.accessToken) {
      this.addAccessTokenHeader(request, token.accessToken);
    }
  }

  /**
   * Adds the OAuth access token to the request's Authorization header.
   * @param request - The HTTP request to modify
   * @param token - The access token to add
   */
  private addAccessTokenHeader(request: Request, token: string): void {
    request.addHeaderParam('Authorization', {
      key: 'Authorization',
      value: `Bearer ${token}`,
      explode: false,
      encode: false,
      style: SerializationStyle.SIMPLE,
      isLimit: false,
      isOffset: false,
      isCursor: false,
    });
  }
}
