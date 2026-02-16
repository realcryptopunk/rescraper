export const SYSTEM_PROMPT = `You are a real estate agent research assistant. Given an agent's name and brokerage, find their professional contact information and background. Return ONLY valid JSON with no additional text.`;

export function buildUserPrompt(agentName: string, brokerage: string | null, zipCodes: string[]): string {
  const brokerageStr = brokerage ? ` at ${brokerage}` : '';
  const zipsStr = zipCodes.slice(0, 5).join(', ');

  return `Find contact and professional information for real estate agent "${agentName}"${brokerageStr}, active in ZIP codes: ${zipsStr}.

Return JSON with these fields (use null if not found):
{
  "phone": "phone number",
  "email": "email address",
  "linkedIn": "LinkedIn profile URL",
  "website": "personal or brokerage website",
  "yearsExperience": number or null,
  "designations": ["CRS", "ABR", etc.],
  "recentSalesVolume": estimated number of sales in past 12 months or null,
  "reviewCount": number of online reviews or null,
  "averageRating": average rating out of 5 or null,
  "socialProfiles": ["urls to social media profiles"]
}`;
}
