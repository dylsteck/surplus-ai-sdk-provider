import {
  wrapFetchWithPayment,
  wrapFetchWithPaymentFromConfig,
  type x402Client,
  type x402ClientConfig,
  type x402HTTPClient,
} from '@x402/fetch';

export type SurplusPaymentClient = x402Client | x402HTTPClient;

export type SurplusPaymentFetch = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

export interface CreateSurplusPaymentFetchOptions {
  /**
   * Fetch implementation to wrap. Defaults to `globalThis.fetch`.
   */
  fetch?: typeof globalThis.fetch;

  /**
   * Configured x402 client (preferred when you already registered schemes).
   */
  client?: SurplusPaymentClient;

  /**
   * Alternative to `client`: build a client from config via
   * `wrapFetchWithPaymentFromConfig`.
   */
  config?: x402ClientConfig;
}

/**
 * Create a payment-aware fetch for Surplus x402 inference endpoints.
 *
 * Surplus returns HTTP 402 with `PAYMENT-REQUIRED` on unpaid
 * `/v1/chat/completions` (and related) requests. The wrapped fetch signs the
 * challenge and retries the same request.
 *
 * Prefer Surplus's `upto` scheme when your client supports it; `exact` remains
 * a compatibility fallback.
 *
 * @example
 * ```ts
 * import { wrapFetchWithPayment, x402Client } from '@x402/fetch';
 * import { ExactEvmScheme } from '@x402/evm';
 * import { createSurplus, createSurplusPaymentFetch } from 'surplus-ai-sdk-provider';
 *
 * const client = new x402Client().register('eip155:*', new ExactEvmScheme(signer));
 * const paymentFetch = createSurplusPaymentFetch({ client });
 *
 * const surplusX402 = createSurplus({ fetch: paymentFetch });
 * ```
 */
export function createSurplusPaymentFetch(
  options: CreateSurplusPaymentFetchOptions,
): SurplusPaymentFetch {
  const baseFetch = options.fetch ?? globalThis.fetch.bind(globalThis);

  if (options.client !== undefined && options.config !== undefined) {
    throw new Error(
      'Pass either `client` or `config` to createSurplusPaymentFetch, not both.',
    );
  }

  if (options.client !== undefined) {
    return wrapFetchWithPayment(baseFetch, options.client);
  }

  if (options.config !== undefined) {
    return wrapFetchWithPaymentFromConfig(baseFetch, options.config);
  }

  throw new Error(
    'createSurplusPaymentFetch requires either `client` or `config`.',
  );
}

export {
  wrapFetchWithPayment,
  wrapFetchWithPaymentFromConfig,
  type x402Client,
  type x402ClientConfig,
  type x402HTTPClient,
};
