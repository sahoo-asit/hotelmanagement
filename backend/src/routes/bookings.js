import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
router.use(authenticate);

// Generate booking number
const generateBookingNumber = () => {
  const date = new Date();
  const prefix = `BK${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${suffix}`;
};

// Get all bookings
router.get('/', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const where = { hotelId: req.user.hotelId };
    if (status) where.status = status;

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          guest: { select: { name: true, phone: true } },
          room: { select: { number: true, roomType: { select: { name: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: Number(limit),
      }),
      prisma.booking.count({ where }),
    ]);
    res.json({ bookings, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// Get single booking
router.get('/:id', async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: {
        guest: true,
        room: { include: { roomType: true } },
        payments: { orderBy: { createdAt: 'desc' } },
        bookingServices: { orderBy: { createdAt: 'desc' } },
        createdBy: { select: { name: true } },
      },
    });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) { next(err); }
});

// Create booking (Enhanced with address and payment fields)
router.post('/', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { 
      // Guest details
      guestName, 
      guestPhone, 
      guestEmail,
      // Address details
      addressLine1,
      state,
      district,
      country,
      // Booking details
      roomId, 
      checkInDate, 
      checkOutDate, 
      totalGuests,
      adults, 
      children, 
      // Payment details
      totalAmount,
      discount,
      finalAmount,
      advancePaid,
      remainingAmount,
      paymentMethod,
      // Other
      notes, 
      source 
    } = req.body;

    // Validations
    if (!guestName || !guestPhone) {
      return res.status(400).json({ message: 'Guest name and phone are required' });
    }
    if (!roomId) {
      return res.status(400).json({ message: 'Room selection is required' });
    }
    if (adults < 1) {
      return res.status(400).json({ message: 'At least 1 adult is required' });
    }
    if (state === 'Odisha' && !district) {
      return res.status(400).json({ message: 'District is required for Odisha' });
    }
    if (remainingAmount < 0) {
      return res.status(400).json({ message: 'Remaining amount cannot be negative' });
    }

    // Find or create guest with address details
    let guest = await prisma.guest.findFirst({ where: { phone: guestPhone, hotelId: req.user.hotelId } });
    if (!guest) {
      guest = await prisma.guest.create({
        data: { 
          name: guestName, 
          phone: guestPhone, 
          email: guestEmail || null,
          addressLine1: addressLine1 || null,
          state: state || 'Odisha',
          district: district || null,
          country: country || 'India',
          hotelId: req.user.hotelId 
        },
      });
    } else {
      // Update guest with new address info if provided
      guest = await prisma.guest.update({
        where: { id: guest.id },
        data: {
          name: guestName,
          email: guestEmail || guest.email,
          addressLine1: addressLine1 || guest.addressLine1,
          state: state || guest.state,
          district: district || guest.district,
          country: country || guest.country,
        },
      });
    }

    // Get room rate
    const room = await prisma.room.findUnique({ where: { id: roomId }, include: { roomType: true } });
    if (!room) return res.status(400).json({ message: 'Room not found' });
    if (room.status !== 'AVAILABLE') return res.status(400).json({ message: 'Room not available' });

    // Calculate amounts if not provided
    const roomRate = room.roomType.basePrice;
    const calcTotalAmount = totalAmount || roomRate;
    const calcDiscount = discount || 0;
    const calcFinalAmount = finalAmount || (calcTotalAmount - calcDiscount);
    const calcAdvancePaid = advancePaid || 0;
    const calcRemainingAmount = remainingAmount !== undefined ? remainingAmount : (calcFinalAmount - calcAdvancePaid);

    const booking = await prisma.booking.create({
      data: {
        bookingNumber: generateBookingNumber(),
        guestId: guest.id,
        roomId,
        hotelId: req.user.hotelId,
        createdById: req.user.id,
        checkInDate: checkInDate ? new Date(checkInDate) : new Date(),
        checkOutDate: checkOutDate ? new Date(checkOutDate) : null,
        totalGuests: totalGuests || (adults || 1) + (children || 0),
        adults: adults || 1,
        children: children || 0,
        roomRate,
        totalAmount: calcTotalAmount,
        discount: calcDiscount,
        finalAmount: calcFinalAmount,
        advancePaid: calcAdvancePaid,
        remainingAmount: calcRemainingAmount,
        paymentMethod: calcAdvancePaid > 0 ? (paymentMethod || 'CASH') : null,
        notes,
        source: source || 'WALK_IN',
        status: 'BOOKED',
      },
      include: { guest: true, room: { include: { roomType: true } } },
    });

    // Create initial payment record if advance paid
    if (calcAdvancePaid > 0) {
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          amount: calcAdvancePaid,
          method: paymentMethod || 'CASH',
          status: 'PAID',
          notes: 'Advance payment at booking',
        },
      });
    }

    // Mark room as occupied
    await prisma.room.update({ where: { id: roomId }, data: { status: 'OCCUPIED' } });

    res.status(201).json(booking);
  } catch (err) { next(err); }
});

// Check-in
router.post('/:id/check-in', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { photoUrl, idProofUrl, idType, idNumber } = req.body;
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id }, include: { guest: true } });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'BOOKED') return res.status(400).json({ message: 'Cannot check-in. Current status: ' + booking.status });

    // Update guest info if provided
    if (photoUrl || idProofUrl) {
      const guestData = {};
      if (photoUrl) guestData.photoUrl = photoUrl;
      if (idProofUrl) guestData.idProofUrl = idProofUrl;
      if (idType) guestData.idType = idType;
      if (idNumber) guestData.idNumber = idNumber;
      await prisma.guest.update({ where: { id: booking.guestId }, data: guestData });
    }

    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status: 'CHECKED_IN', actualCheckIn: new Date() },
      include: { guest: true, room: { include: { roomType: true } } },
    });

    res.json(updated);
  } catch (err) { next(err); }
});

// Check-out
router.post('/:id/check-out', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'CHECKED_IN') return res.status(400).json({ message: 'Guest not checked in' });

    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status: 'CHECKED_OUT', actualCheckOut: new Date() },
      include: { guest: true, room: { include: { roomType: true } } },
    });

    // Free up room
    await prisma.room.update({ where: { id: booking.roomId }, data: { status: 'AVAILABLE' } });

    res.json(updated);
  } catch (err) { next(err); }
});

// Cancel booking
router.post('/:id/cancel', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (['CHECKED_OUT', 'CANCELLED'].includes(booking.status)) {
      return res.status(400).json({ message: 'Cannot cancel' });
    }

    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED' },
    });

    await prisma.room.update({ where: { id: booking.roomId }, data: { status: 'AVAILABLE' } });

    res.json(updated);
  } catch (err) { next(err); }
});

// Add service to booking
router.post('/:id/services', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { serviceName, amount, quantity, serviceTypeId, notes } = req.body;
    const totalServiceAmount = (amount || 0) * (quantity || 1);

    const service = await prisma.bookingService.create({
      data: {
        bookingId: req.params.id,
        serviceName,
        amount: totalServiceAmount,
        quantity: quantity || 1,
        serviceTypeId,
        notes,
      },
    });

    // Get current booking to recalculate amounts
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    const newTotalAmount = booking.totalAmount + totalServiceAmount;
    const newFinalAmount = newTotalAmount - booking.discount;
    const newRemainingAmount = newFinalAmount - booking.advancePaid;

    // Update booking totals with recalculated amounts
    await prisma.booking.update({
      where: { id: req.params.id },
      data: { 
        totalAmount: newTotalAmount,
        finalAmount: newFinalAmount,
        remainingAmount: newRemainingAmount,
      },
    });

    res.status(201).json(service);
  } catch (err) { next(err); }
});

export default router;
