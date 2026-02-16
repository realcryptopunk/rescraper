export interface ListingCard {
  url: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number | null;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  status: 'for_sale' | 'pending' | 'sold' | 'unknown';
  agentName: string | null;
  brokerageName: string | null;
  photoUrl: string | null;
  scrapedAt: string;
}

export interface ListingDetail extends ListingCard {
  agentPhone: string | null;
  agentEmail: string | null;
  description: string | null;
  daysOnMarket: number | null;
  mlsNumber: string | null;
  propertyType: string | null;
  yearBuilt: number | null;
  lotSize: string | null;
}
