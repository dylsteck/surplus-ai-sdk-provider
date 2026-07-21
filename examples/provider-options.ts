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
  max_price_per_1m: 8,
};

const { text } = await generateText({
  model: surplus('llama-3.3-70b'),
  prompt: 'Summarize the benefits of spot-priced inference in one paragraph.',
  providerOptions: {
    surplus: routing,
  },
});

console.log(text);
