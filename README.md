# surplus-ai-sdk-provider

Surplus Intelligence provider for the [Vercel AI SDK](https://ai-sdk.dev).

Thin wrapper around [`createOpenAICompatible`](https://ai-sdk.dev/providers/openai-compatible-providers/custom-providers) plus an optional Anthropic-skin factory and an x402 payment-aware fetch helper.

- **API:** https://api.surplusintelligence.ai
- **Docs:** https://www.surplusintelligence.ai/llms.txt

## Install

```bash
npm install surplus-ai-sdk-provider @ai-sdk/openai-compatible ai
```

The Anthropic skin is a separate entry and needs the optional peer:

```bash
npm install surplus-ai-sdk-provider @ai-sdk/anthropic ai
```

Optional x402 schemes (see examples):

```bash
npm install @x402/evm viem
```

Requires Node.js `>=22.12`.

## Quick start (API key)

```ts
import { generateText } from 'ai';
import { surplus } from 'surplus-ai-sdk-provider';

const { text } = await generateText({
  model: surplus('llama-3.3-70b'),
  prompt: 'Explain why inference marketplaces can reduce model costs.',
});

console.log(text);
```

```bash
export SURPLUS_API_KEY="inf_your_key"
```

`createSurplus` / `surplus` also read `SURPLUS_INTELLIGENCE_API_KEY`.

## Model factories

```ts
import { surplus } from 'surplus-ai-sdk-provider';

surplus('llama-3.3-70b');              // chat (callable)
surplus.chatModel('claude-opus-4.6');
surplus.completionModel('llama-3.3-70b');
surplus.embeddingModel('venice-embed-1');
surplus.imageModel('venice-z-image-turbo');
```

Model IDs are a small curated union plus `(string & {})`. Some curated chat IDs are Surplus aliases that resolve to a canonical catalog id. For the live catalog:

```bash
curl https://api.surplusintelligence.ai/v1/models
curl https://api.surplusintelligence.ai/api/markets
```

## Minimum-discount routing

```ts
import { generateText } from 'ai';
import { createSurplus } from 'surplus-ai-sdk-provider';

const surplus50 = createSurplus({
  apiKey: process.env.SURPLUS_API_KEY,
  minDiscount: 50,
});

const { text } = await generateText({
  model: surplus50('llama-3.3-70b'),
  prompt: 'Write a two-sentence product description.',
});
```

Chat, completions, and images resolve to `https://api.surplusintelligence.ai/min50/v1/...`.

`minDiscount: 0` maps to `/min0/v1`, which Surplus treats as distinct from omitting the floor: offers must be at least as cheap as the direct/reference price.

Embeddings have no `/min{N}` mirror. `embeddingModel()` always calls `/v1/embeddings` (or the same path under a custom `baseURL` after any `/min{N}` segment is removed). Other qualifiers such as `/zdr` are preserved.

## Zero data retention

Point `baseURL` at the documented ZDR root. This package does not add a separate `zdr` option:

```ts
import { createSurplus } from 'surplus-ai-sdk-provider';

const surplusZdr = createSurplus({
  apiKey: process.env.SURPLUS_API_KEY,
  baseURL: 'https://api.surplusintelligence.ai/zdr',
});
```

That resolves to `https://api.surplusintelligence.ai/zdr/v1`. Combined with `minDiscount: 30`, chat uses `/zdr/min30/v1` and embeddings use `/zdr/v1/embeddings`. See [Zero data retention](https://www.surplusintelligence.ai/docs/marketplace/zero-data-retention).

## Surplus routing controls

Unknown values under `providerOptions.surplus` are flattened into chat, completions, and image request bodies:

```ts
import { generateText } from 'ai';
import {
  surplus,
  type SurplusProviderOptions,
} from 'surplus-ai-sdk-provider';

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

const { text } = await generateText({
  model: surplus('glm-4.7'),
  prompt: 'Summarize the benefits of spot-priced inference.',
  providerOptions: {
    surplus: routing,
  },
});
```

Supported fields: `provider`, `provider_url`, `provider_base_url`, `providers_blocked`, `provider_order`, and `si_route` (`objective`, `price_tolerance_pct`, `max_latency_ms`, `cache`). Price ceilings (`max_price_per_1m`) are retired.

Embeddings forward the documented `provider` and `providers_blocked` fields from `providerOptions.surplus`.

## x402 (no API key)

Surplus returns HTTP 402 on unpaid OpenAI-compatible endpoints. Pass a payment-aware `fetch`. Prefer the `upto` scheme; `exact` remains a fallback.

```ts
import { UptoEvmScheme } from '@x402/evm';
import { x402Client } from '@x402/fetch';
import { generateText } from 'ai';
import { privateKeyToAccount } from 'viem/accounts';
import {
  createSurplus,
  createSurplusPaymentFetch,
} from 'surplus-ai-sdk-provider';

const signer = privateKeyToAccount(process.env.EVM_PRIVATE_KEY as `0x${string}`);
const client = new x402Client().register(
  'eip155:*',
  new UptoEvmScheme(signer),
);

const surplusX402 = createSurplus({
  fetch: createSurplusPaymentFetch({ client }),
});

const { text } = await generateText({
  model: surplusX402('llama-3.3-70b'),
  prompt: 'Say exactly: pong',
  maxOutputTokens: 8,
});
```

`upto` needs a one-time USDC Permit2 approval on Base.

## Anthropic skin

Import the Anthropic factory from `surplus-ai-sdk-provider/anthropic`. The main entry does not load `@ai-sdk/anthropic`.

```ts
import { generateText } from 'ai';
import { createSurplusAnthropic } from 'surplus-ai-sdk-provider/anthropic';

const surplusAnthropic = createSurplusAnthropic({
  apiKey: process.env.SURPLUS_API_KEY,
  minDiscount: 30,
});

const { text } = await generateText({
  model: surplusAnthropic('claude-opus-4.6'),
  prompt: 'Hello from Surplus.',
});
```

Points `@ai-sdk/anthropic` at `https://api.surplusintelligence.ai/anthropic/v1` (or `/anthropic/min{N}/v1`). Auth uses `Authorization: Bearer inf_…`. The Anthropic skin does **not** issue x402 402 challenges.

## Responses API (recipe)

Not a first-class export in v0.1. Use `@ai-sdk/openai` against Surplus:

```ts
import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

const surplusOpenAI = createOpenAI({
  apiKey: process.env.SURPLUS_API_KEY,
  baseURL: 'https://api.surplusintelligence.ai/v1',
  name: 'surplus',
});

const { text } = await generateText({
  model: surplusOpenAI.responses('gpt-5.2'),
  prompt: 'Hello via Responses.',
});
```

## `createSurplus` settings

| Option | Description |
|--------|-------------|
| `apiKey` | Buyer key (`inf_…`). Optional for x402. |
| `baseURL` | Default `https://api.surplusintelligence.ai`. May include `/v1`, `/minN/v1`, or `/zdr`. |
| `minDiscount` | Integer 0–100. Chat, completions, and images use `/min{N}/v1`. Embeddings omit the min segment. |
| `headers` / `queryParams` | Extra request metadata |
| `fetch` | Custom / payment-aware fetch |
| `includeUsage` | Default `true` |
| `supportsStructuredOutputs` | Default `false` |

## Examples

See [`examples/`](./examples):

- `api-key.ts`
- `min-discount.ts`
- `provider-options.ts`
- `x402.ts`
- `anthropic.ts`

## Scripts

```bash
npm run build
npm run typecheck
npm run typecheck:examples
npm test
```

## License

MIT
