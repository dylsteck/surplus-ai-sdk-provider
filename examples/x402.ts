/**
 * x402 payment-aware Surplus provider (no API key).
 *
 *   export EVM_PRIVATE_KEY="0x..."
 *   npm install @x402/evm viem ai
 *   npx tsx examples/x402.ts
 *
 * Prefer Surplus's `upto` scheme when your client supports it.
 * ExactEvmScheme is shown here as the simplest compatibility path.
 */
import { ExactEvmScheme } from '@x402/evm';
import { x402Client } from '@x402/fetch';
import { generateText } from 'ai';
import { privateKeyToAccount } from 'viem/accounts';
import {
  createSurplus,
  createSurplusPaymentFetch,
} from '../src/index.js';

const privateKey = process.env.EVM_PRIVATE_KEY;
if (!privateKey) {
  throw new Error('Set EVM_PRIVATE_KEY to a Base wallet with USDC.');
}

const signer = privateKeyToAccount(privateKey as `0x${string}`);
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

console.log(text);
