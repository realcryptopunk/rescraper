import type { Logger } from './logger.js';

export type ErrorCategory = 'TRANSIENT' | 'RATE_LIMITED' | 'BLOCKED' | 'NOT_FOUND' | 'FATAL';

export interface RetryOptions {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  classify?: (error: unknown) => ErrorCategory;
  logger?: Logger;
  label?: string;
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 30000,
};

export function classifyError(error: unknown): ErrorCategory {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('rate limit') || msg.includes('429') || msg.includes('too many')) {
      return 'RATE_LIMITED';
    }
    if (msg.includes('blocked') || msg.includes('cloudflare') || msg.includes('challenge')) {
      return 'BLOCKED';
    }
    if (msg.includes('not found') || msg.includes('404')) {
      return 'NOT_FOUND';
    }
    if (msg.includes('timeout') || msg.includes('econnreset') || msg.includes('econnrefused') || msg.includes('socket')) {
      return 'TRANSIENT';
    }
  }
  return 'TRANSIENT';
}

export async function retry<T>(
  fn: () => Promise<T>,
  opts: Partial<RetryOptions> = {},
): Promise<T> {
  const options = { ...DEFAULT_OPTIONS, ...opts };
  const classify = options.classify ?? classifyError;
  let lastError: unknown;

  for (let attempt = 0; attempt <= options.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const category = classify(error);

      if (category === 'NOT_FOUND' || category === 'FATAL') {
        throw error;
      }

      if (attempt >= options.maxRetries) {
        break;
      }

      const jitter = Math.random() * 0.3 + 0.85;
      let delay = options.baseDelay * Math.pow(2, attempt) * jitter;
      if (category === 'RATE_LIMITED') {
        delay *= 2;
      }
      delay = Math.min(delay, options.maxDelay);

      options.logger?.warn(
        { attempt: attempt + 1, maxRetries: options.maxRetries, delay: Math.round(delay), category, label: options.label },
        `Retry after ${category} error`,
      );

      await sleep(delay);
    }
  }

  throw lastError;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
