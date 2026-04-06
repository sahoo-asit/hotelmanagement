import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const types = await prisma.roomType.findMany({
      where: { hotelId: req.user.hotelId },
      include: { _count: { select: { rooms: true } } },
      orderBy: { basePrice: 'asc' },
    });
    res.json(types);
  } catch (err) { next(err); }
});

router.post('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { name, description, basePrice, maxGuests, amenities } = req.body;
    const type = await prisma.roomType.create({
      data: { name, description, basePrice, maxGuests, amenities: amenities || [], hotelId: req.user.hotelId },
    });
    res.status(201).json(type);
  } catch (err) { next(err); }
});

router.put('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const type = await prisma.roomType.update({ where: { id: req.params.id }, data: req.body });
    res.json(type);
  } catch (err) { next(err); }
});

router.delete('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    await prisma.roomType.delete({ where: { id: req.params.id } });
    res.json({ message: 'Room type deleted' });
  } catch (err) { next(err); }
});

export default router;
