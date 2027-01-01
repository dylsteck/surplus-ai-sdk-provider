/**
 * Minimum-discount routing (`/min50/v1/...`).
 *
 *   export SURPLUS_API_KEY="inf_your_key"
 *   npx tsx examples/min-discount.ts
 */
import { generateText } from 'ai';
import { createSurplus } from '../src/index.js';

const apiKey = process.env.SURPLUS_API_KEY;
const surplus50 = createSurplus({
  ...(apiKey === undefined ? {} : { apiKey }),
  minDiscount: 50,
});

const { text } = await generateText({
  model: surplus50('llama-3.3-70b'),
  prompt: 'Write a two-sentence product description for an inference marketplace.',
});

console.log(text);
