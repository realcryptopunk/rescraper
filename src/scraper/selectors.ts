export const SELECTORS = {
  // Listing card selectors on search results page
  listingCard: '[data-testid="property-card"], .BasePropertyCard_propertyCardWrap__J0xUj, .property-card',
  cardAddress: '[data-testid="card-address"], .card-address, .property-address',
  cardPrice: '[data-testid="card-price"], .card-price, .property-price',
  cardBeds: '[data-testid="property-meta-beds"], .property-meta-beds',
  cardBaths: '[data-testid="property-meta-baths"], .property-meta-baths',
  cardSqft: '[data-testid="property-meta-sqft"], .property-meta-sqft',
  cardStatus: '[data-testid="card-status"], .property-status',
  cardLink: 'a[href*="/realestateandhomes-detail/"], a[data-testid="property-anchor"]',
  cardPhoto: 'img[data-testid="property-image"], .property-card img',
  cardAgent: '[data-testid="card-branding-agent-name"], .branding-agent-name',
  cardBrokerage: '[data-testid="card-branding-broker-name"], .branding-broker-name',

  // Pagination
  nextPage: 'a[aria-label="Go to next page"], [data-testid="pagination-next"]',
  paginationActive: '[aria-current="page"], .pagination-active',

  // Block/challenge detection
  challengePage: '#challenge-running, .cf-browser-verification, #cf-challenge-running',
  captchaFrame: 'iframe[src*="captcha"], iframe[src*="challenge"]',

  // General
  noResults: '[data-testid="no-results"], .no-results-message',
  searchResultsCount: '[data-testid="total-results"], .result-count',
} as const;
