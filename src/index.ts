export { createSurplus, surplus } from './provider.js';
export type {
  SurplusProvider,
  SurplusProviderSettings,
} from './provider.js';

export {
  createSurplusPaymentFetch,
  wrapFetchWithPayment,
  wrapFetchWithPaymentFromConfig,
} from './x402.js';
export type {
  CreateSurplusPaymentFetchOptions,
  SurplusPaymentClient,
  SurplusPaymentFetch,
  x402Client,
  x402ClientConfig,
  x402HTTPClient,
} from './x402.js';

export type {
  SurplusJSONObject,
  SurplusJSONValue,
  SurplusProviderOptions,
  SurplusSiRoute,
  SurplusSiRouteObjective,
} from './provider-options.js';

export type {
  SurplusChatModelId,
  SurplusCompletionModelId,
  SurplusEmbeddingModelId,
  SurplusImageModelId,
} from './model-ids.js';

export {
  createEmbeddingCompatibleBaseURL,
  createOpenAICompatibleBaseURL,
  DEFAULT_SURPLUS_BASE_URL,
  normalizeMinDiscount,
  stripMinDiscountSegments,
} from './base-url.js';
