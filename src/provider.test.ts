import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, expectTypeOf, it } from 'vitest';

import {
  createAnthropicCompatibleBaseURL,
  createEmbeddingCompatibleBaseURL,
  createOpenAICompatibleBaseURL,
  DEFAULT_SURPLUS_ANTHROPIC_ROOT,
  DEFAULT_SURPLUS_BASE_URL,
  normalizeMinDiscount,
  stripMinDiscountSegments,
} from './base-url.js';
import { createSurplus } from './provider.js';
import { createSurplusAnthropic } from './anthropic.js';
import type { SurplusProviderOptions } from './provider-options.js';
import { createSurplusPaymentFetch } from './x402.js';

const srcDir = dirname(fileURLToPath(import.meta.url));

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('normalizeMinDiscount', () => {
  it('returns undefined when unset and preserves 0 as min0', () => {
    expect(normalizeMinDiscount(undefined)).toBeUndefined();
    expect(normalizeMinDiscount(0)).toBe(0);
  });

  it('accepts integers 0–100', () => {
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

  it('maps minDiscount 0 to /min0/v1', () => {
    expect(
      createOpenAICompatibleBaseURL(DEFAULT_SURPLUS_BASE_URL, 0),
    ).toBe('https://api.surplusintelligence.ai/min0/v1');
  });

  it('inserts /min{N}/v1 when baseURL already ends with /v1', () => {
    expect(
      createOpenAICompatibleBaseURL(
        'https://api.surplusintelligence.ai/v1',
        30,
      ),
    ).toBe('https://api.surplusintelligence.ai/min30/v1');
  });

  it('preserves a custom ZDR base URL and stacks minDiscount', () => {
    expect(
      createOpenAICompatibleBaseURL(
        'https://api.surplusintelligence.ai/zdr',
        undefined,
      ),
    ).toBe('https://api.surplusintelligence.ai/zdr/v1');
    expect(
      createOpenAICompatibleBaseURL(
        'https://api.surplusintelligence.ai/zdr/v1',
        30,
      ),
    ).toBe('https://api.surplusintelligence.ai/zdr/min30/v1');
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

describe('createEmbeddingCompatibleBaseURL', () => {
  it('uses /v1/embeddings even when minDiscount is set', () => {
    expect(
      createEmbeddingCompatibleBaseURL(DEFAULT_SURPLUS_BASE_URL, 50),
    ).toBe('https://api.surplusintelligence.ai/v1');
    expect(
      createEmbeddingCompatibleBaseURL(DEFAULT_SURPLUS_BASE_URL, 0),
    ).toBe('https://api.surplusintelligence.ai/v1');
  });

  it('strips a min segment already present on a custom baseURL', () => {
    expect(
      createEmbeddingCompatibleBaseURL(
        'https://api.surplusintelligence.ai/min50/v1',
        undefined,
      ),
    ).toBe('https://api.surplusintelligence.ai/v1');
    expect(
      createEmbeddingCompatibleBaseURL(
        'https://proxy.example/min30/zdr/v1',
        undefined,
      ),
    ).toBe('https://proxy.example/zdr/v1');
    expect(
      createEmbeddingCompatibleBaseURL(
        'https://api.surplusintelligence.ai/zdr/min30/v1',
        undefined,
      ),
    ).toBe('https://api.surplusintelligence.ai/zdr/v1');
  });

  it('preserves a custom non-min baseURL', () => {
    expect(
      createEmbeddingCompatibleBaseURL('https://proxy.example/v1', undefined),
    ).toBe('https://proxy.example/v1');
    expect(
      createEmbeddingCompatibleBaseURL('https://proxy.example', 40),
    ).toBe('https://proxy.example/v1');
  });
});

describe('stripMinDiscountSegments', () => {
  it('removes min0 through min100 without touching other path parts', () => {
    expect(stripMinDiscountSegments('https://api.surplusintelligence.ai/min0/v1')).toBe(
      'https://api.surplusintelligence.ai/v1',
    );
    expect(
      stripMinDiscountSegments(
        'https://api.surplusintelligence.ai/anthropic/min100/v1',
      ),
    ).toBe('https://api.surplusintelligence.ai/anthropic/v1');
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

  it('maps minDiscount 0 to /anthropic/min0/v1', () => {
    expect(
      createAnthropicCompatibleBaseURL(DEFAULT_SURPLUS_ANTHROPIC_ROOT, 0),
    ).toBe('https://api.surplusintelligence.ai/anthropic/min0/v1');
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

describe('createSurplus request URLs', () => {
  it('sends chat, completions, and images to the min-discount URL and embeddings to /v1', async () => {
    const calls: Array<{ url: string; body: unknown }> = [];
    const fetchMock: typeof fetch = async (input, init) => {
      const url = String(input);
      const body =
        typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
      calls.push({ url, body });

      if (url.endsWith('/embeddings')) {
        return jsonResponse({
          object: 'list',
          data: [{ object: 'embedding', index: 0, embedding: [0.1, 0.2] }],
          model: 'venice-embed-1',
          usage: { prompt_tokens: 1, total_tokens: 1 },
        });
      }

      if (url.endsWith('/images/generations')) {
        return jsonResponse({
          created: 1,
          data: [{ b64_json: 'aaa' }],
        });
      }

      if (url.endsWith('/completions') && !url.endsWith('/chat/completions')) {
        return jsonResponse({
          id: 'cmpl_1',
          object: 'text_completion',
          created: 1,
          model: 'llama-3.3-70b',
          choices: [{ index: 0, text: 'ok', finish_reason: 'stop' }],
        });
      }

      return jsonResponse({
        id: 'chatcmpl_1',
        object: 'chat.completion',
        created: 1,
        model: 'llama-3.3-70b',
        choices: [
          {
            index: 0,
            message: { role: 'assistant', content: 'ok' },
            finish_reason: 'stop',
          },
        ],
        usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
      });
    };

    const provider = createSurplus({
      apiKey: 'inf_test',
      minDiscount: 50,
      fetch: fetchMock,
    });

    await provider('llama-3.3-70b').doGenerate({
      prompt: [{ role: 'user', content: [{ type: 'text', text: 'hi' }] }],
    });
    await provider.completionModel('llama-3.3-70b').doGenerate({
      prompt: [{ role: 'user', content: [{ type: 'text', text: 'hi' }] }],
    });
    await provider.imageModel('venice-z-image-turbo').doGenerate({
      prompt: 'a cat',
      n: 1,
      size: undefined,
      aspectRatio: undefined,
      seed: undefined,
      files: undefined,
      mask: undefined,
      providerOptions: {},
    });
    await provider.embeddingModel('venice-embed-1').doEmbed({
      values: ['hi'],
      providerOptions: {
        surplus: {
          provider: 'venice',
          providers_blocked: ['openrouter'],
        },
      },
    });

    expect(calls.map((call) => call.url)).toEqual([
      'https://api.surplusintelligence.ai/min50/v1/chat/completions',
      'https://api.surplusintelligence.ai/min50/v1/completions',
      'https://api.surplusintelligence.ai/min50/v1/images/generations',
      'https://api.surplusintelligence.ai/v1/embeddings',
    ]);
    expect(calls[3]?.body).toMatchObject({
      model: 'venice-embed-1',
      provider: 'venice',
      providers_blocked: ['openrouter'],
    });
  });

  it('keeps a custom baseURL and still drops minDiscount for embeddings', async () => {
    const urls: string[] = [];
    const fetchMock: typeof fetch = async (input) => {
      urls.push(String(input));
      if (String(input).endsWith('/embeddings')) {
        return jsonResponse({
          object: 'list',
          data: [{ object: 'embedding', index: 0, embedding: [0.1] }],
          model: 'venice-embed-1',
          usage: { prompt_tokens: 1, total_tokens: 1 },
        });
      }

      return jsonResponse({
        id: 'chatcmpl_1',
        object: 'chat.completion',
        created: 1,
        model: 'llama-3.3-70b',
        choices: [
          {
            index: 0,
            message: { role: 'assistant', content: 'ok' },
            finish_reason: 'stop',
          },
        ],
      });
    };

    const provider = createSurplus({
      apiKey: 'inf_test',
      baseURL: 'https://proxy.example/zdr',
      minDiscount: 20,
      fetch: fetchMock,
    });

    await provider('llama-3.3-70b').doGenerate({
      prompt: [{ role: 'user', content: [{ type: 'text', text: 'hi' }] }],
    });
    await provider.embeddingModel('venice-embed-1').doEmbed({
      values: ['hi'],
    });

    expect(urls).toEqual([
      'https://proxy.example/zdr/min20/v1/chat/completions',
      'https://proxy.example/zdr/v1/embeddings',
    ]);
  });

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

describe('package entrypoints', () => {
  it('keeps Anthropic out of the main entry source', () => {
    const indexSource = readFileSync(join(srcDir, 'index.ts'), 'utf8');
    expect(indexSource).not.toMatch(/anthropic/i);
    expect(indexSource).not.toMatch(/@ai-sdk\/anthropic/);
  });

  it('accepts SurplusProviderOptions as a JSON object', () => {
    const routing: SurplusProviderOptions = {
      provider: 'zai',
      providers_blocked: ['openrouter'],
      provider_order: ['venice', 'openai'],
      si_route: {
        objective: 'latency',
        price_tolerance_pct: 15,
        max_latency_ms: 4000,
      },
    };

    expectTypeOf(routing).toMatchTypeOf<Record<string, unknown>>();
    expect(routing.provider).toBe('zai');
  });
});
