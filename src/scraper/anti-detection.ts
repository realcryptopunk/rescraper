import type { Page } from 'playwright-core';
import { SELECTORS } from './selectors.js';

export function randomDelay(min: number, max: number): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function humanScroll(page: Page): Promise<void> {
  const scrollSteps = Math.floor(Math.random() * 4) + 2;
  for (let i = 0; i < scrollSteps; i++) {
    const distance = Math.floor(Math.random() * 500) + 200;
    await page.mouse.wheel(0, distance);
    await randomDelay(300, 800);
  }
}

export async function isBlocked(page: Page): Promise<boolean> {
  try {
    const challenge = await page.$(SELECTORS.challengePage);
    if (challenge) return true;

    const captcha = await page.$(SELECTORS.captchaFrame);
    if (captcha) return true;

    const title = await page.title();
    if (title.toLowerCase().includes('just a moment') || title.toLowerCase().includes('access denied')) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

export async function waitForContent(page: Page, timeout: number = 15000): Promise<boolean> {
  try {
    await page.waitForSelector(
      `${SELECTORS.listingCard}, ${SELECTORS.noResults}`,
      { timeout },
    );
    return true;
  } catch {
    return false;
  }
}
