import {
  createAnthropic,
  type AnthropicProvider,
  type AnthropicProviderSettings,
} from '@ai-sdk/anthropic';

import {
  createAnthropicCompatibleBaseURL,
  DEFAULT_SURPLUS_ANTHROPIC_ROOT,
  readDefaultApiKey,
} from './base-url.js';

export interface SurplusAnthropicProviderSettings {
  /**
   * Surplus buyer API key (`inf_…`).
   * Sent as `Authorization: Bearer` via Anthropic `authToken`.
   * Defaults to `SURPLUS_API_KEY` or `SURPLUS_INTELLIGENCE_API_KEY`.
   */
  apiKey?: string;

  /**
   * Anthropic-skin root. Defaults to
   * `https://api.surplusintelligence.ai/anthropic`.
   */
  baseURL?: string;

  /**
   * Require marketplace sellers to meet at least this discount percent (0–100).
   * Rewrites the path to `/anthropic/min{N}/v1/...`. `0` maps to `min0`, which
   * Surplus treats as distinct from omitting the floor.
   */
  minDiscount?: number;

  /**
   * Extra request headers.
   */
  headers?: Record<string, string>;

  /**
   * Custom fetch implementation.
   *
   * Note: Surplus's Anthropic skin does not issue x402 402 challenges
   * (API-key auth only).
   */
  fetch?: AnthropicProviderSettings['fetch'];
}

export type SurplusAnthropicProvider = AnthropicProvider;

export type { SurplusAnthropicModelId } from './model-ids.js';

export {
  createAnthropicCompatibleBaseURL,
  DEFAULT_SURPLUS_ANTHROPIC_ROOT,
  normalizeMinDiscount,
} from './base-url.js';

/**
 * Create a Surplus Intelligence Anthropic-skin AI SDK provider.
 *
 * Points `@ai-sdk/anthropic` at Surplus's `/anthropic` Messages API so you can
 * use Claude Code / Anthropic SDK shapes against the marketplace.
 */
export function createSurplusAnthropic(
  settings: SurplusAnthropicProviderSettings = {},
): SurplusAnthropicProvider {
  const apiKey = settings.apiKey ?? readDefaultApiKey();

  return createAnthropic({
    name: 'surplus.anthropic',
    baseURL: createAnthropicCompatibleBaseURL(
      settings.baseURL ?? DEFAULT_SURPLUS_ANTHROPIC_ROOT,
      settings.minDiscount,
    ),
    // Surplus documents Bearer via ANTHROPIC_AUTH_TOKEN; also accepts x-api-key.
    ...(apiKey === undefined ? {} : { authToken: apiKey }),
    ...(settings.headers === undefined ? {} : { headers: settings.headers }),
    ...(settings.fetch === undefined ? {} : { fetch: settings.fetch }),
  });
}

/**
 * Default Surplus Anthropic-skin provider (reads `SURPLUS_API_KEY` when set).
 */
export const surplusAnthropic = createSurplusAnthropic();
