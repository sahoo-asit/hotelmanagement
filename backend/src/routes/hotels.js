import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

// Get current hotel
router.get('/current', async (req, res, next) => {
  try {
    const hotel = await prisma.hotel.findUnique({ where: { id: req.user.hotelId } });
    res.json(hotel);
  } catch (err) { next(err); }
});

// Update hotel info
router.put('/current', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { name, address, phone, email } = req.body;
    const hotel = await prisma.hotel.update({
      where: { id: req.user.hotelId },
      data: { name, address, phone, email },
    });
    res.json(hotel);
  } catch (err) { next(err); }
});

// Update UPI ID
router.put('/upi', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { upiId } = req.body;
    const hotel = await prisma.hotel.update({
      where: { id: req.user.hotelId },
      data: { upiId },
    });
    res.json({ upiId: hotel.upiId });
  } catch (err) { next(err); }
});

// Get feature flags
router.get('/features', async (req, res, next) => {
  try {
    const hotel = await prisma.hotel.findUnique({
      where: { id: req.user.hotelId },
      select: { features: true },
    });
    res.json(hotel.features);
  } catch (err) { next(err); }
});

// Update feature flags
router.put('/features', authorize('ADMIN'), async (req, res, next) => {
  try {
    const hotel = await prisma.hotel.update({
      where: { id: req.user.hotelId },
      data: { features: req.body },
    });
    res.json(hotel.features);
  } catch (err) { next(err); }
});

export default router;
