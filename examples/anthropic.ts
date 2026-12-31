/**
 * Surplus Anthropic skin via @ai-sdk/anthropic.
 *
 *   export SURPLUS_API_KEY="inf_your_key"
 *   npx tsx examples/anthropic.ts
 */
import { generateText } from 'ai';
import { createSurplusAnthropic } from '../src/anthropic.js';

const apiKey = process.env.SURPLUS_API_KEY;
const surplusAnthropic = createSurplusAnthropic({
  ...(apiKey === undefined ? {} : { apiKey }),
  minDiscount: 30,
});

const { text } = await generateText({
  model: surplusAnthropic('claude-opus-4.6'),
  prompt: 'Hello from Surplus Anthropic skin. Reply in one short sentence.',
});

console.log(text);
