import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

// Get all guests
router.get('/', async (req, res, next) => {
  try {
    const guests = await prisma.guest.findMany({
      where: { hotelId: req.user.hotelId },
      include: { _count: { select: { bookings: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(guests);
  } catch (err) { next(err); }
});

// Search guest by phone
router.get('/search', async (req, res, next) => {
  try {
    const { phone } = req.query;
    const guests = await prisma.guest.findMany({
      where: { hotelId: req.user.hotelId, phone: { contains: phone } },
      take: 10,
    });
    res.json(guests);
  } catch (err) { next(err); }
});

// Get single guest
router.get('/:id', async (req, res, next) => {
  try {
    const guest = await prisma.guest.findUnique({
      where: { id: req.params.id },
      include: {
        bookings: {
          include: { room: { select: { number: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });
    if (!guest) return res.status(404).json({ message: 'Guest not found' });
    res.json(guest);
  } catch (err) { next(err); }
});

// Create guest
router.post('/', async (req, res, next) => {
  try {
    const { name, phone, email, address, idType, idNumber } = req.body;
    const guest = await prisma.guest.create({
      data: { name, phone, email, address, idType, idNumber, hotelId: req.user.hotelId },
    });
    res.status(201).json(guest);
  } catch (err) { next(err); }
});

export default router;
