/**
 * Surplus marketplace routing controls.
 *
 * Pass these under AI SDK `providerOptions.surplus` — the OpenAI-compatible
 * adapter flattens unknown values into the outgoing request body.
 *
 * @see https://www.surplusintelligence.ai/docs/api-reference/chat-completions
 */
export interface SurplusProviderOptions {
  /**
   * Provider hint — a single provider id/name/host, or an allow-list array.
   * Narrows routing before cheapest-offer selection.
   */
  provider?: string | string[];

  /**
   * Provider URL hint (single value). Matched by provider host.
   */
  provider_url?: string;

  /**
   * Provider base URL hint (single value). Alias of `provider_url`.
   */
  provider_base_url?: string;

  /**
   * Skip sellers above this price (USD per 1M tokens).
   * Also accepted as the `X-Max-Price-Per-1M` header.
   */
  max_price_per_1m?: number;
}
