import { NextApiRequest, NextApiResponse } from 'next';
import { getSUITData } from '@/lib/solar-data-processor';

/**
 * API route for SUIT solar imagery data
 * @param req NextApiRequest
 * @param res NextApiResponse
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { limit = '10' } = req.query;
    
    // Get SUIT data from cache
    const data = await getSUITData(parseInt(limit as string, 10));
    
    res.status(200).json({
      success: true,
      data,
      timestamp: new Date().toISOString(),
      source: 'SUIT Instrument'
    });
  } catch (error) {
    console.error('Error in SUIT API route:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch SUIT data',
      timestamp: new Date().toISOString()
    });
  }
}
