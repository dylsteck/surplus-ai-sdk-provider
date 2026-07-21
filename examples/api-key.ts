/**
 * API-key usage against Surplus via the AI SDK.
 *
 *   export SURPLUS_API_KEY="inf_your_key"
 *   npx tsx examples/api-key.ts
 */
import { generateText } from 'ai';
import { surplus } from '../src/index.js';

const { text } = await generateText({
  model: surplus('llama-3.3-70b'),
  prompt: 'Explain why inference marketplaces can reduce model costs.',
});

console.log(text);
