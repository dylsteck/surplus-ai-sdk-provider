export const DEFAULT_SURPLUS_BASE_URL =
  'https://api.surplusintelligence.ai';

export const DEFAULT_SURPLUS_ANTHROPIC_ROOT =
  'https://api.surplusintelligence.ai/anthropic';

/**
 * Validates and normalizes a minimum-discount percentage.
 * Returns `undefined` when unset or `0` (no discount routing).
 */
export function normalizeMinDiscount(
  minDiscount: number | undefined,
): number | undefined {
  if (minDiscount === undefined || minDiscount === 0) {
    return undefined;
  }

  if (
    !Number.isInteger(minDiscount) ||
    minDiscount < 1 ||
    minDiscount > 100
  ) {
    throw new RangeError(
      'minDiscount must be an integer from 1 through 100.',
    );
  }

  return minDiscount;
}

/**
 * Builds an OpenAI-compatible Surplus API base URL ending in `/v1`
 * (or `/min{N}/v1` when a minimum discount is requested).
 */
export function createOpenAICompatibleBaseURL(
  baseURL: string,
  minDiscount: number | undefined,
): string {
  const normalized = baseURL.replace(/\/+$/, '');
  const discount = normalizeMinDiscount(minDiscount);

  if (/\/min\d+\/v1$/.test(normalized)) {
    if (discount !== undefined) {
      throw new Error(
        'Do not set minDiscount when baseURL already contains a /minN/v1 prefix.',
      );
    }

    return normalized;
  }

  if (normalized.endsWith('/v1')) {
    const root = normalized.slice(0, -3);

    return discount === undefined
      ? normalized
      : `${root}/min${discount}/v1`;
  }

  return discount === undefined
    ? `${normalized}/v1`
    : `${normalized}/min${discount}/v1`;
}

/**
 * Builds the Anthropic-skin base URL for `@ai-sdk/anthropic`.
 *
 * The AI SDK Anthropic provider expects a prefix that already includes `/v1`
 * (default: `https://api.anthropic.com/v1`) and appends `/messages`.
 *
 * Surplus paths:
 * - `…/anthropic/v1`
 * - `…/anthropic/min{N}/v1`
 */
export function createAnthropicCompatibleBaseURL(
  rootURL: string,
  minDiscount: number | undefined,
): string {
  let normalized = rootURL.replace(/\/+$/, '');
  // Tolerate a full Messages path if someone pastes it by mistake.
  normalized = normalized.replace(/\/v1\/messages$/, '');

  const discount = normalizeMinDiscount(minDiscount);

  if (/\/min\d+\/v1$/.test(normalized)) {
    if (discount !== undefined) {
      throw new Error(
        'Do not set minDiscount when baseURL already contains a /minN/v1 prefix.',
      );
    }

    return normalized;
  }

  if (normalized.endsWith('/v1')) {
    const root = normalized.slice(0, -3);

    return discount === undefined
      ? normalized
      : `${root}/min${discount}/v1`;
  }

  if (/\/min\d+$/.test(normalized)) {
    if (discount !== undefined) {
      throw new Error(
        'Do not set minDiscount when baseURL already contains a /minN prefix.',
      );
    }

    return `${normalized}/v1`;
  }

  return discount === undefined
    ? `${normalized}/v1`
    : `${normalized}/min${discount}/v1`;
}

export function readDefaultApiKey(): string | undefined {
  const processLike = (
    globalThis as {
      process?: {
        env?: Record<string, string | undefined>;
      };
    }
  ).process;

  return (
    processLike?.env?.SURPLUS_API_KEY ??
    processLike?.env?.SURPLUS_INTELLIGENCE_API_KEY
  );
}
