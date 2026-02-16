import type { Logger } from '../utils/logger.js';
import type { EnrichmentConfig } from '../types/config.js';
import { retry } from '../utils/retry.js';

export interface PerplexityResponse {
  choices: { message: { content: string } }[];
}

export class PerplexityClient {
  private apiKey: string;
  private config: EnrichmentConfig;
  private logger: Logger;

  constructor(apiKey: string, config: EnrichmentConfig, logger: Logger) {
    this.apiKey = apiKey;
    this.config = config;
    this.logger = logger;
  }

  async chat(systemPrompt: string, userPrompt: string): Promise<string> {
    return retry(
      async () => {
        const res = await fetch('https://api.perplexity.ai/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: this.config.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            max_tokens: this.config.maxTokens,
          }),
        });

        if (!res.ok) {
          const body = await res.text();
          if (res.status === 429) {
            throw new Error(`Rate limited (429): ${body}`);
          }
          throw new Error(`Perplexity API error ${res.status}: ${body}`);
        }

        const data = (await res.json()) as PerplexityResponse;
        return data.choices[0]?.message?.content ?? '';
      },
      { maxRetries: 3, baseDelay: 2000, logger: this.logger, label: 'perplexity' },
    );
  }
}
