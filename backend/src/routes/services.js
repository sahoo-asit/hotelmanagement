import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

// Get all service types
router.get('/', async (req, res, next) => {
  try {
    const services = await prisma.serviceType.findMany({
      where: { hotelId: req.user.hotelId, active: true },
      orderBy: { name: 'asc' },
    });
    res.json(services);
  } catch (err) { next(err); }
});

// Create service type
router.post('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { name, icon, defaultPrice } = req.body;
    const service = await prisma.serviceType.create({
      data: { name, icon, defaultPrice, hotelId: req.user.hotelId },
    });
    res.status(201).json(service);
  } catch (err) { next(err); }
});

export default router;
