import { AsyncLocalStorage } from 'node:async_hooks';

import type { EmbeddingModelV4 } from '@ai-sdk/provider';

const embeddingProviderOptions = new AsyncLocalStorage<
  Record<string, unknown> | undefined
>();

const EMBEDDING_ROUTING_KEYS = ['provider', 'providers_blocked'] as const;

function readSurplusOptions(
  providerOptions: unknown,
): Record<string, unknown> | undefined {
  if (providerOptions === null || typeof providerOptions !== 'object') {
    return undefined;
  }

  const surplus = (providerOptions as Record<string, unknown>).surplus;
  if (surplus === null || typeof surplus !== 'object' || Array.isArray(surplus)) {
    return undefined;
  }

  return surplus as Record<string, unknown>;
}

function requestURL(input: RequestInfo | URL): string {
  if (typeof input === 'string') {
    return input;
  }

  if (input instanceof URL) {
    return input.href;
  }

  return input.url;
}

/**
 * Capture `providerOptions.surplus` for the duration of an embeddings call.
 * The OpenAI-compatible embedding model otherwise drops unknown keys.
 */
export function wrapSurplusEmbeddingModel(
  model: EmbeddingModelV4,
): EmbeddingModelV4 {
  return {
    specificationVersion: model.specificationVersion,
    provider: model.provider,
    modelId: model.modelId,
    get maxEmbeddingsPerCall() {
      return model.maxEmbeddingsPerCall;
    },
    get supportsParallelCalls() {
      return model.supportsParallelCalls;
    },
    doEmbed(options) {
      return embeddingProviderOptions.run(
        readSurplusOptions(options.providerOptions),
        () => model.doEmbed(options),
      );
    },
  };
}

/**
 * Copy documented Surplus embedding routing fields into the JSON body.
 */
export function wrapFetchForSurplusEmbeddings(
  baseFetch: typeof globalThis.fetch,
): typeof globalThis.fetch {
  const wrapped: typeof globalThis.fetch = async (input, init) => {
    const options = embeddingProviderOptions.getStore();
    const url = requestURL(input);

    if (
      options === undefined ||
      !url.includes('/embeddings') ||
      typeof init?.body !== 'string'
    ) {
      return baseFetch(input, init);
    }

    try {
      const body = JSON.parse(init.body) as Record<string, unknown>;
      let changed = false;

      for (const key of EMBEDDING_ROUTING_KEYS) {
        if (body[key] === undefined && options[key] !== undefined) {
          body[key] = options[key];
          changed = true;
        }
      }

      if (!changed) {
        return baseFetch(input, init);
      }

      return baseFetch(input, {
        ...init,
        body: JSON.stringify(body),
      });
    } catch {
      return baseFetch(input, init);
    }
  };

  return wrapped;
}
