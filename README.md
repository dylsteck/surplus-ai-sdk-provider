# surplus-ai-sdk-provider

Surplus Intelligence provider for the [Vercel AI SDK](https://ai-sdk.dev).

Thin wrapper around [`createOpenAICompatible`](https://ai-sdk.dev/providers/openai-compatible-providers/custom-providers) plus an Anthropic-skin factory and an x402 payment-aware fetch helper.

- **API:** https://api.surplusintelligence.ai  
- **Docs:** https://www.surplusintelligence.ai/llms.txt

## Install

```bash
npm install surplus-ai-sdk-provider @ai-sdk/openai-compatible ai
# optional Anthropic skin:
npm install @ai-sdk/anthropic
# optional x402 schemes (see examples):
npm install @x402/evm viem
```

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
surplus.embeddingModel('text-embedding-3-small');
surplus.imageModel('dall-e-3');
```

Model IDs are a small curated union plus `(string & {})`. For the live catalog:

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

Resolves to `https://api.surplusintelligence.ai/min50/v1/chat/completions`.

## Surplus routing controls

Unknown values under `providerOptions.surplus` are flattened into the request body:

```ts
import { generateText } from 'ai';
import {
  surplus,
  type SurplusProviderOptions,
} from 'surplus-ai-sdk-provider';

const routing: SurplusProviderOptions = {
  provider: 'zai',
  max_price_per_1m: 8,
};

const { text } = await generateText({
  model: surplus('glm-4.7'),
  prompt: 'Summarize the benefits of spot-priced inference.',
  providerOptions: {
    surplus: routing,
  },
});
```

Supported fields: `provider`, `provider_url`, `provider_base_url`, `max_price_per_1m`.

## x402 (no API key)

Surplus returns HTTP 402 on unpaid OpenAI-compatible endpoints. Pass a payment-aware `fetch`:

```ts
import { ExactEvmScheme } from '@x402/evm';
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
  new ExactEvmScheme(signer),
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

Prefer Surplus's `upto` scheme when your client supports it (`exact` remains a fallback). `upto` needs a one-time USDC Permit2 approval on Base.

## Anthropic skin

```ts
import { generateText } from 'ai';
import { createSurplusAnthropic } from 'surplus-ai-sdk-provider';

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
| `baseURL` | Default `https://api.surplusintelligence.ai` |
| `minDiscount` | Integer 1–100 → `/min{N}/v1` |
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
npm test
```

## License

MIT
