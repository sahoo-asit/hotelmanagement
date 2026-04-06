import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

// Create payment
router.post('/', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { bookingId, amount, method, reference, notes } = req.body;
    if (!bookingId || !amount) {
      return res.status(400).json({ message: 'Booking ID and amount required' });
    }

    const payment = await prisma.payment.create({
      data: { bookingId, amount, method: method || 'CASH', reference, notes },
    });

    // Get current booking to recalculate
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    const newAdvancePaid = booking.advancePaid + amount;
    const newRemainingAmount = Math.max(0, booking.finalAmount - newAdvancePaid);

    // Update booking with new payment amounts
    await prisma.booking.update({
      where: { id: bookingId },
      data: { 
        advancePaid: newAdvancePaid,
        remainingAmount: newRemainingAmount,
      },
    });

    res.status(201).json(payment);
  } catch (err) { next(err); }
});

// Get payments for a booking
router.get('/booking/:bookingId', async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { bookingId: req.params.bookingId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(payments);
  } catch (err) { next(err); }
});

// Generate UPI QR data
router.post('/generate-qr', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { amount, bookingId } = req.body;
    const hotel = await prisma.hotel.findUnique({
      where: { id: req.user.hotelId },
      select: { upiId: true, name: true },
    });
    if (!hotel?.upiId) {
      return res.status(400).json({ message: 'UPI ID not configured. Ask admin to add it in settings.' });
    }

    // UPI deep link format
    const upiLink = `upi://pay?pa=${hotel.upiId}&pn=${encodeURIComponent(hotel.name)}&am=${amount}&cu=INR&tn=Hotel Payment`;

    res.json({ upiLink, upiId: hotel.upiId, amount });
  } catch (err) { next(err); }
});

// Mark payment as paid
router.put('/:id/mark-paid', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const payment = await prisma.payment.update({
      where: { id: req.params.id },
      data: { status: 'PAID' },
    });
    res.json(payment);
  } catch (err) { next(err); }
});

export default router;
