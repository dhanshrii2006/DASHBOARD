import { NextApiRequest, NextApiResponse } from 'next';
import { fetchForecastData, fetchKpIndex } from '@/lib/alert-system';

/**
 * API route for space weather forecast data
 * @param req NextApiRequest
 * @param res NextApiResponse
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // The type parameter determines what data to return
    const { type = 'full' } = req.query;
    
    if (type === 'kp-index') {
      // Return only the current Kp index
      const kpData = await fetchKpIndex();
      
      return res.status(200).json({
        success: true,
        data: kpData,
        timestamp: new Date().toISOString()
      });
    }
    
    // Default: return the full forecast
    const forecastData = await fetchForecastData();
    
    res.status(200).json({
      success: true,
      data: forecastData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error in forecast API route:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch forecast data',
      timestamp: new Date().toISOString()
    });
  }
}
