export const DEFAULT_SURPLUS_BASE_URL =
  'https://api.surplusintelligence.ai';

export const DEFAULT_SURPLUS_ANTHROPIC_ROOT =
  'https://api.surplusintelligence.ai/anthropic';

const MIN_DISCOUNT_SEGMENT = /\/min(?:0|[1-9]\d?|100)(?=\/|$)/g;

/**
 * Validates and normalizes a minimum-discount percentage.
 * Returns `undefined` when unset. `0` is preserved because Surplus `min0`
 * is distinct from plain `/v1` routing.
 */
export function normalizeMinDiscount(
  minDiscount: number | undefined,
): number | undefined {
  if (minDiscount === undefined) {
    return undefined;
  }

  if (
    !Number.isInteger(minDiscount) ||
    minDiscount < 0 ||
    minDiscount > 100
  ) {
    throw new RangeError(
      'minDiscount must be an integer from 0 through 100.',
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
 * Builds the embeddings base URL.
 *
 * Surplus embeddings have no `/min{N}` mirror, including `min0`. Any
 * minimum-discount segment is removed while other qualifiers such as `/zdr`
 * are preserved.
 */
export function createEmbeddingCompatibleBaseURL(
  baseURL: string,
  minDiscount: number | undefined,
): string {
  return stripMinDiscountSegments(
    createOpenAICompatibleBaseURL(baseURL, minDiscount),
  );
}

/**
 * Removes Surplus `/min{N}` path segments from a base URL.
 */
export function stripMinDiscountSegments(url: string): string {
  return url.replace(MIN_DISCOUNT_SEGMENT, '');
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
