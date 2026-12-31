/**
 * JSON value compatible with the AI SDK `JSONObject` constraint on
 * `providerOptions`.
 */
export type SurplusJSONValue =
  | null
  | string
  | number
  | boolean
  | SurplusJSONObject
  | SurplusJSONValue[];

/**
 * JSON object compatible with the AI SDK `JSONObject` constraint on
 * `providerOptions`.
 */
export type SurplusJSONObject = {
  [key: string]: SurplusJSONValue | undefined;
};

/**
 * How Surplus should choose among eligible offers.
 *
 * @see https://www.surplusintelligence.ai/docs/marketplace/routing-controls
 */
export type SurplusSiRouteObjective =
  | 'price'
  | 'latency'
  | 'reliability'
  | 'price_without_cache';

/**
 * Body-only routing objective for text requests.
 *
 * `cache` is documented as a `si_route` field, but the public docs do not
 * currently list its allowed values, so it is accepted as JSON.
 */
export type SurplusSiRoute = SurplusJSONObject & {
  objective?: SurplusSiRouteObjective;
  price_tolerance_pct?: number;
  max_latency_ms?: number;
  cache?: SurplusJSONValue;
};

/**
 * Surplus marketplace routing controls.
 *
 * Pass these under AI SDK `providerOptions.surplus`. Chat, completions, and
 * image models flatten unknown keys into the outgoing request body.
 * Embeddings forward the documented `provider` and `providers_blocked` fields.
 *
 * `max_price_per_1m` is retired and is not part of this type.
 *
 * @see https://www.surplusintelligence.ai/docs/api-reference/chat-completions
 * @see https://www.surplusintelligence.ai/docs/marketplace/routing-controls
 * @see https://www.surplusintelligence.ai/docs/api-reference/embeddings
 */
export type SurplusProviderOptions = SurplusJSONObject & {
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
   * Providers to refuse for this request. A string or array; matched on
   * provider family or host.
   */
  providers_blocked?: string | string[];

  /**
   * Preferred attempt order by provider family or host. Ordering only;
   * it does not change eligibility.
   */
  provider_order?: string[];

  /**
   * Objective and related ranking controls.
   */
  si_route?: SurplusSiRoute;
};
