import type { BrowserContext, Page } from 'playwright-core';
import type { Logger } from '../utils/logger.js';
import type { ScraperConfig } from '../types/config.js';
import type { ListingCard } from '../types/listing.js';
import { SELECTORS } from './selectors.js';
import { randomDelay, humanScroll, isBlocked, waitForContent } from './anti-detection.js';

function buildSearchUrl(zip: string, page: number = 1): string {
  const base = `https://www.realtor.com/realestateandhomes-search/${zip}`;
  return page > 1 ? `${base}/pg-${page}` : base;
}

export async function scrapeZip(
  context: BrowserContext,
  zip: string,
  config: ScraperConfig,
  logger: Logger,
): Promise<{ listings: ListingCard[]; blocked: boolean }> {
  const allListings: ListingCard[] = [];
  let page: Page | null = null;
  let blocked = false;

  try {
    page = await context.newPage();
    await page.setViewportSize({ width: 1920, height: 1080 });

    for (let pageNum = 1; pageNum <= config.maxPagesPerZip; pageNum++) {
      const url = buildSearchUrl(zip, pageNum);
      logger.debug({ zip, page: pageNum, url }, 'Navigating to search page');

      await randomDelay(config.minDelay, config.maxDelay);

      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      } catch (err) {
        logger.warn({ zip, page: pageNum, error: (err as Error).message }, 'Navigation timeout');
        break;
      }

      if (await isBlocked(page)) {
        logger.warn({ zip, page: pageNum }, 'Blocked detected');
        blocked = true;
        break;
      }

      const hasContent = await waitForContent(page);
      if (!hasContent) {
        logger.debug({ zip, page: pageNum }, 'No content found, stopping pagination');
        break;
      }

      const noResults = await page.$(SELECTORS.noResults);
      if (noResults) {
        logger.debug({ zip }, 'No results for ZIP');
        break;
      }

      await humanScroll(page);

      const listings = await extractListings(page, zip, logger);
      allListings.push(...listings);
      logger.debug({ zip, page: pageNum, count: listings.length }, 'Extracted listings');

      const hasNext = await page.$(SELECTORS.nextPage);
      if (!hasNext) break;
    }
  } finally {
    if (page) {
      try { await page.close(); } catch { /* ignore */ }
    }
  }

  return { listings: allListings, blocked };
}

async function extractListings(page: Page, zip: string, logger: Logger): Promise<ListingCard[]> {
  const cards = await page.$$(SELECTORS.listingCard);
  const listings: ListingCard[] = [];

  for (const card of cards) {
    try {
      const address = await safeText(card, SELECTORS.cardAddress);
      if (!address) continue;

      const priceText = await safeText(card, SELECTORS.cardPrice);
      const price = parsePrice(priceText);

      const bedsText = await safeText(card, SELECTORS.cardBeds);
      const bathsText = await safeText(card, SELECTORS.cardBaths);
      const sqftText = await safeText(card, SELECTORS.cardSqft);

      const linkEl = await card.$(SELECTORS.cardLink);
      const href = linkEl ? await linkEl.getAttribute('href') : null;
      const url = href ? (href.startsWith('http') ? href : `https://www.realtor.com${href}`) : '';

      const photoEl = await card.$(SELECTORS.cardPhoto);
      const photoUrl = photoEl ? await photoEl.getAttribute('src') : null;

      const agentName = await safeText(card, SELECTORS.cardAgent);
      const brokerageName = await safeText(card, SELECTORS.cardBrokerage);
      const statusText = await safeText(card, SELECTORS.cardStatus);

      listings.push({
        url,
        address,
        city: '',
        state: '',
        zipCode: zip,
        price,
        beds: parseIntSafe(bedsText),
        baths: parseIntSafe(bathsText),
        sqft: parseIntSafe(sqftText),
        status: parseStatus(statusText),
        agentName,
        brokerageName,
        photoUrl,
        scrapedAt: new Date().toISOString(),
      });
    } catch (err) {
      logger.debug({ error: (err as Error).message }, 'Failed to extract listing card');
    }
  }

  return listings;
}

async function safeText(parent: any, selector: string): Promise<string | null> {
  try {
    const el = await parent.$(selector);
    if (!el) return null;
    const text = await el.textContent();
    return text?.trim() || null;
  } catch {
    return null;
  }
}

function parsePrice(text: string | null): number | null {
  if (!text) return null;
  const cleaned = text.replace(/[^0-9]/g, '');
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? null : num;
}

function parseIntSafe(text: string | null): number | null {
  if (!text) return null;
  const cleaned = text.replace(/[^0-9]/g, '');
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? null : num;
}

function parseStatus(text: string | null): ListingCard['status'] {
  if (!text) return 'unknown';
  const lower = text.toLowerCase();
  if (lower.includes('sold')) return 'sold';
  if (lower.includes('pending')) return 'pending';
  if (lower.includes('sale')) return 'for_sale';
  return 'unknown';
}
