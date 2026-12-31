import { describe, expectTypeOf, it } from 'vitest';

import type { SurplusProviderOptions } from './provider-options.js';

type JSONValue =
  | null
  | string
  | number
  | boolean
  | JSONObject
  | JSONValue[];

type JSONObject = {
  [key: string]: JSONValue | undefined;
};

describe('SurplusProviderOptions', () => {
  it('is assignable to the AI SDK JSONObject constraint', () => {
    expectTypeOf<SurplusProviderOptions>().toMatchTypeOf<JSONObject>();
  });

  it('keeps autocomplete for documented routing fields', () => {
    const routing: SurplusProviderOptions = {
      provider: ['zai', 'openrouter'],
      provider_url: 'https://api.z.ai/api/paas/v4',
      provider_base_url: 'https://api.uncensored.com/api/v1',
      providers_blocked: 'venice',
      provider_order: ['venice', 'openai'],
      si_route: {
        objective: 'price',
        price_tolerance_pct: 10,
        max_latency_ms: 2500,
      },
    };

    expectTypeOf(routing.provider).toEqualTypeOf<
      string | string[] | undefined
    >();
    expectTypeOf(routing.si_route?.objective).toEqualTypeOf<
      'price' | 'latency' | 'reliability' | 'price_without_cache' | undefined
    >();
  });
});
