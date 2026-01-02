import express from 'express';
import { prisma } from '../db/prisma.js';

const router = express.Router();

/**
 * GET /api/calendar
 * Public endpoint for the calendar display (no auth required)
 * Returns all events for display on the Pi
 * Optional query params: startDate, endDate for filtering
 */
router.get('/', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const where = {};
    
    // Add date filtering if provided
    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) {
        where.startDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.startDate.lte = new Date(endDate);
      }
    }
    
    const events = await prisma.event.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        startDate: 'asc',
      },
    });
    
    res.json(events);
  } catch (error) {
    console.error('Get calendar events error:', error);
    res.status(500).json({ error: 'Failed to fetch calendar events' });
  }
});

export default router;

