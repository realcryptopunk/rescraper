import { Router, type Request, type Response } from 'express';
import { ZIP_CODES } from '../../src/config/zip-codes.js';

const router = Router();

const ZIP_MARKETS: Record<string, string[]> = {
  'Los Angeles': ZIP_CODES.filter((z) => z.startsWith('900')),
  'New York': ZIP_CODES.filter((z) => z.startsWith('100')),
  'Miami': ZIP_CODES.filter((z) => z.startsWith('331')),
  'Chicago': ZIP_CODES.filter((z) => z.startsWith('606')),
  'Dallas/Houston': ZIP_CODES.filter((z) => z.startsWith('750') || z.startsWith('770')),
  'Phoenix': ZIP_CODES.filter((z) => z.startsWith('850')),
  'San Francisco': ZIP_CODES.filter((z) => z.startsWith('941')),
  'Seattle': ZIP_CODES.filter((z) => z.startsWith('981')),
  'Denver': ZIP_CODES.filter((z) => z.startsWith('802')),
  'Atlanta': ZIP_CODES.filter((z) => z.startsWith('303')),
  'Boston': ZIP_CODES.filter((z) => z.startsWith('021')),
  'Las Vegas': ZIP_CODES.filter((z) => z.startsWith('891')),
  'Nashville': ZIP_CODES.filter((z) => z.startsWith('372')),
  'Austin': ZIP_CODES.filter((z) => z.startsWith('787')),
  'Charlotte': ZIP_CODES.filter((z) => z.startsWith('282')),
  'Portland': ZIP_CODES.filter((z) => z.startsWith('972')),
  'Minneapolis': ZIP_CODES.filter((z) => z.startsWith('554')),
  'San Diego': ZIP_CODES.filter((z) => z.startsWith('921')),
  'Tampa': ZIP_CODES.filter((z) => z.startsWith('336')),
};

router.get('/zips', (_req: Request, res: Response) => {
  res.json({
    markets: ZIP_MARKETS,
    total: ZIP_CODES.length,
  });
});

export default router;
