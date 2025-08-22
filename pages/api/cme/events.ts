import { NextApiRequest, NextApiResponse } from 'next';
import { getCMEEvents, getCMEEventById } from '@/lib/cme-detection';

/**
 * API route for CME event catalog
 * @param req NextApiRequest
 * @param res NextApiResponse
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id, limit = '20', offset = '0', startDate, endDate, isEarthDirected } = req.query;
    
    // If ID is provided, get a specific CME event
    if (id) {
      const cmeEvent = await getCMEEventById(id as string);
      
      if (!cmeEvent) {
        return res.status(404).json({
          success: false,
          error: 'CME event not found',
          timestamp: new Date().toISOString()
        });
      }
      
      return res.status(200).json({
        success: true,
        data: cmeEvent,
        timestamp: new Date().toISOString()
      });
    }
    
    // Otherwise, get a list of CME events with filters
    const options: any = {
      limit: parseInt(limit as string, 10),
      offset: parseInt(offset as string, 10)
    };
    
    // Add optional filters only if they are provided
    if (startDate) options.startDate = startDate as string;
    if (endDate) options.endDate = endDate as string;
    if (isEarthDirected === 'true' || isEarthDirected === 'false') {
      options.isEarthDirected = isEarthDirected === 'true';
    }
    
    const cmeEvents = await getCMEEvents(options);
    
    res.status(200).json({
      success: true,
      data: cmeEvents,
      timestamp: new Date().toISOString(),
      count: cmeEvents.length,
      pagination: {
        limit: options.limit,
        offset: options.offset,
        total: cmeEvents.length // In a real implementation, this would be a count query
      }
    });
  } catch (error) {
    console.error('Error in CME catalog API route:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch CME events',
      timestamp: new Date().toISOString()
    });
  }
}
