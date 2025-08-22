import { NextApiRequest, NextApiResponse } from 'next';
import { getASPEXData } from '@/lib/solar-data-processor';

/**
 * API route for ASPEX solar wind data
 * @param req NextApiRequest
 * @param res NextApiResponse
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { timeframe = '24h' } = req.query;
    
    // Get data from cache (populated by Kafka consumer)
    const data = await getASPEXData(timeframe as string);
    
    res.status(200).json({
      success: true,
      data,
      timestamp: new Date().toISOString(),
      source: 'ASPEX Instrument via Kafka'
    });
  } catch (error) {
    console.error('Error in ASPEX API route:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch solar wind data',
      timestamp: new Date().toISOString()
    });
  }
}
