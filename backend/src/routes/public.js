import { Router } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

// Get hotel rooms (public)
router.get('/:slug/rooms', async (req, res, next) => {
  try {
    const hotel = await prisma.hotel.findUnique({
      where: { slug: req.params.slug },
      select: { id: true, name: true },
    });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const roomTypes = await prisma.roomType.findMany({
      where: { hotelId: hotel.id },
      include: {
        rooms: { where: { status: 'AVAILABLE' }, select: { id: true } },
      },
    });

    const result = roomTypes.map((rt) => ({
      id: rt.id,
      name: rt.name,
      description: rt.description,
      price: rt.basePrice,
      maxGuests: rt.maxGuests,
      amenities: rt.amenities,
      availableCount: rt.rooms.length,
    }));

    res.json({ hotel: hotel.name, roomTypes: result });
  } catch (err) { next(err); }
});

// Public booking (no auth)
router.post('/:slug/book', async (req, res, next) => {
  try {
    const hotel = await prisma.hotel.findUnique({ where: { slug: req.params.slug } });
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

    const features = typeof hotel.features === 'string' ? JSON.parse(hotel.features) : hotel.features;
    if (!features?.bookings) {
      return res.status(400).json({ message: 'Online booking is disabled' });
    }

    const { name, phone, roomTypeId, checkInDate, checkOutDate } = req.body;
    if (!name || !phone || !roomTypeId) {
      return res.status(400).json({ message: 'Name, phone, and room type required' });
    }

    // Find available room
    const room = await prisma.room.findFirst({
      where: { hotelId: hotel.id, roomType: { id: roomTypeId }, status: 'AVAILABLE' },
      include: { roomType: true },
    });
    if (!room) return res.status(400).json({ message: 'No rooms available for this type' });

    // Find or create guest
    let guest = await prisma.guest.findFirst({ where: { phone, hotelId: hotel.id } });
    if (!guest) {
      guest = await prisma.guest.create({ data: { name, phone, hotelId: hotel.id } });
    }

    // Find a system user to assign as creator
    const systemUser = await prisma.user.findFirst({ where: { hotelId: hotel.id, role: 'ADMIN' } });

    const booking = await prisma.booking.create({
      data: {
        bookingNumber: `BK${Date.now().toString(36).toUpperCase()}`,
        guestId: guest.id,
        roomId: room.id,
        hotelId: hotel.id,
        createdById: systemUser.id,
        checkInDate: checkInDate ? new Date(checkInDate) : new Date(),
        checkOutDate: checkOutDate ? new Date(checkOutDate) : null,
        roomRate: room.roomType.basePrice,
        totalAmount: room.roomType.basePrice,
        source: 'ONLINE',
        status: 'BOOKED',
      },
    });

    res.status(201).json({
      message: 'Booking confirmed!',
      bookingNumber: booking.bookingNumber,
    });
  } catch (err) { next(err); }
});

export default router;
