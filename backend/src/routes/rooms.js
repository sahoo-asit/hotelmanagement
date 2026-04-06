import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

// Get all rooms
router.get('/', async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      where: { hotelId: req.user.hotelId },
      include: { roomType: { select: { name: true, basePrice: true, maxGuests: true } } },
      orderBy: { number: 'asc' },
    });
    res.json(rooms);
  } catch (err) { next(err); }
});

// Get available rooms
router.get('/available', async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      where: { hotelId: req.user.hotelId, status: 'AVAILABLE' },
      include: { roomType: { select: { name: true, basePrice: true, maxGuests: true } } },
      orderBy: { number: 'asc' },
    });
    res.json(rooms);
  } catch (err) { next(err); }
});

// Create room
router.post('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { number, floor, roomTypeId, notes } = req.body;
    const room = await prisma.room.create({
      data: { number, floor: floor || 1, roomTypeId, hotelId: req.user.hotelId, notes },
      include: { roomType: true },
    });
    res.status(201).json(room);
  } catch (err) { next(err); }
});

// Update room
router.put('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { number, floor, roomTypeId, status, notes } = req.body;
    const data = {};
    if (number) data.number = number;
    if (floor) data.floor = floor;
    if (roomTypeId) data.roomTypeId = roomTypeId;
    if (status) data.status = status;
    if (notes !== undefined) data.notes = notes;
    const room = await prisma.room.update({
      where: { id: req.params.id },
      data,
      include: { roomType: true },
    });
    res.json(room);
  } catch (err) { next(err); }
});

// Delete room
router.delete('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    await prisma.room.delete({ where: { id: req.params.id } });
    res.json({ message: 'Room deleted' });
  } catch (err) { next(err); }
});

export default router;
