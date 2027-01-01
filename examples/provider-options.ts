/**
 * Per-request Surplus routing controls via providerOptions.surplus.
 *
 *   export SURPLUS_API_KEY="inf_your_key"
 *   npx tsx examples/provider-options.ts
 */
import { generateText } from 'ai';
import {
  surplus,
  type SurplusProviderOptions,
} from '../src/index.js';

const routing: SurplusProviderOptions = {
  provider: 'zai',
  providers_blocked: ['openrouter'],
  provider_order: ['venice'],
  si_route: {
    objective: 'latency',
    price_tolerance_pct: 15,
  },
};

const { text } = await generateText({
  model: surplus('llama-3.3-70b'),
  prompt: 'Summarize the benefits of spot-priced inference in one paragraph.',
  providerOptions: {
    surplus: routing,
  },
});

console.log(text);
