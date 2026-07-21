import { describe, expect, it } from 'vitest';

import {
  createAnthropicCompatibleBaseURL,
  createOpenAICompatibleBaseURL,
  DEFAULT_SURPLUS_ANTHROPIC_ROOT,
  DEFAULT_SURPLUS_BASE_URL,
  normalizeMinDiscount,
} from './base-url.js';
import { createSurplus } from './provider.js';
import { createSurplusAnthropic } from './anthropic.js';
import { createSurplusPaymentFetch } from './x402.js';

describe('normalizeMinDiscount', () => {
  it('returns undefined for unset and 0', () => {
    expect(normalizeMinDiscount(undefined)).toBeUndefined();
    expect(normalizeMinDiscount(0)).toBeUndefined();
  });

  it('accepts integers 1–100', () => {
    expect(normalizeMinDiscount(1)).toBe(1);
    expect(normalizeMinDiscount(50)).toBe(50);
    expect(normalizeMinDiscount(100)).toBe(100);
  });

  it('rejects non-integers and out-of-range values', () => {
    expect(() => normalizeMinDiscount(50.5)).toThrow(RangeError);
    expect(() => normalizeMinDiscount(-1)).toThrow(RangeError);
    expect(() => normalizeMinDiscount(101)).toThrow(RangeError);
  });
});

describe('createOpenAICompatibleBaseURL', () => {
  it('appends /v1 to the default root', () => {
    expect(createOpenAICompatibleBaseURL(DEFAULT_SURPLUS_BASE_URL, undefined)).toBe(
      'https://api.surplusintelligence.ai/v1',
    );
  });

  it('strips trailing slashes', () => {
    expect(
      createOpenAICompatibleBaseURL(
        'https://api.surplusintelligence.ai/',
        undefined,
      ),
    ).toBe('https://api.surplusintelligence.ai/v1');
  });

  it('preserves an existing /v1 suffix', () => {
    expect(
      createOpenAICompatibleBaseURL(
        'https://api.surplusintelligence.ai/v1',
        undefined,
      ),
    ).toBe('https://api.surplusintelligence.ai/v1');
  });

  it('inserts /min{N}/v1 from a root URL', () => {
    expect(
      createOpenAICompatibleBaseURL(DEFAULT_SURPLUS_BASE_URL, 50),
    ).toBe('https://api.surplusintelligence.ai/min50/v1');
  });

  it('inserts /min{N}/v1 when baseURL already ends with /v1', () => {
    expect(
      createOpenAICompatibleBaseURL(
        'https://api.surplusintelligence.ai/v1',
        30,
      ),
    ).toBe('https://api.surplusintelligence.ai/min30/v1');
  });

  it('accepts a baseURL that already contains /minN/v1', () => {
    expect(
      createOpenAICompatibleBaseURL(
        'https://api.surplusintelligence.ai/min50/v1',
        undefined,
      ),
    ).toBe('https://api.surplusintelligence.ai/min50/v1');
  });

  it('rejects minDiscount when baseURL already has /minN/v1', () => {
    expect(() =>
      createOpenAICompatibleBaseURL(
        'https://api.surplusintelligence.ai/min50/v1',
        50,
      ),
    ).toThrow(/already contains a \/minN\/v1 prefix/);
  });
});

describe('createAnthropicCompatibleBaseURL', () => {
  it('appends /v1 to the Anthropic root', () => {
    expect(
      createAnthropicCompatibleBaseURL(
        DEFAULT_SURPLUS_ANTHROPIC_ROOT,
        undefined,
      ),
    ).toBe('https://api.surplusintelligence.ai/anthropic/v1');
  });

  it('inserts /min{N}/v1 under /anthropic', () => {
    expect(
      createAnthropicCompatibleBaseURL(DEFAULT_SURPLUS_ANTHROPIC_ROOT, 50),
    ).toBe('https://api.surplusintelligence.ai/anthropic/min50/v1');
  });

  it('normalizes a root that already ends with /v1', () => {
    expect(
      createAnthropicCompatibleBaseURL(
        'https://api.surplusintelligence.ai/anthropic/v1',
        25,
      ),
    ).toBe('https://api.surplusintelligence.ai/anthropic/min25/v1');
  });

  it('preserves an existing /minN/v1 suffix', () => {
    expect(
      createAnthropicCompatibleBaseURL(
        'https://api.surplusintelligence.ai/anthropic/min50/v1',
        undefined,
      ),
    ).toBe('https://api.surplusintelligence.ai/anthropic/min50/v1');
  });

  it('rejects minDiscount when root already has /minN', () => {
    expect(() =>
      createAnthropicCompatibleBaseURL(
        'https://api.surplusintelligence.ai/anthropic/min50',
        50,
      ),
    ).toThrow(/already contains a \/minN prefix/);
  });

  it('rejects minDiscount when baseURL already has /minN/v1', () => {
    expect(() =>
      createAnthropicCompatibleBaseURL(
        'https://api.surplusintelligence.ai/anthropic/min50/v1',
        50,
      ),
    ).toThrow(/already contains a \/minN\/v1 prefix/);
  });
});

describe('createSurplus', () => {
  it('returns a callable provider with model factories', () => {
    const provider = createSurplus({
      apiKey: 'inf_test',
      minDiscount: 50,
    });

    expect(typeof provider).toBe('function');
    expect(typeof provider.chatModel).toBe('function');
    expect(typeof provider.completionModel).toBe('function');
    expect(typeof provider.embeddingModel).toBe('function');
    expect(typeof provider.imageModel).toBe('function');

    const model = provider('llama-3.3-70b');
    expect(model).toBeDefined();
    expect(model.provider).toContain('surplus');
  });

  it('allows omitting apiKey for x402 flows', () => {
    const provider = createSurplus({});
    expect(typeof provider).toBe('function');
  });
});

describe('createSurplusAnthropic', () => {
  it('returns an Anthropic-compatible provider', () => {
    const provider = createSurplusAnthropic({
      apiKey: 'inf_test',
      minDiscount: 40,
    });

    expect(typeof provider).toBe('function');
    expect(typeof provider.messages).toBe('function');
    expect(typeof provider.languageModel).toBe('function');

    const model = provider('claude-opus-4.6');
    expect(model).toBeDefined();
  });
});

describe('createSurplusPaymentFetch', () => {
  it('requires client or config', () => {
    expect(() => createSurplusPaymentFetch({})).toThrow(
      /requires either `client` or `config`/,
    );
  });

  it('rejects both client and config', () => {
    expect(() =>
      createSurplusPaymentFetch({
        client: {} as never,
        config: {} as never,
      }),
    ).toThrow(/not both/);
  });
});
