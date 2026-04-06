import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);
router.use(authorize('ADMIN', 'MANAGER'));

// Send invoice via WhatsApp
router.post('/send-invoice/:bookingId', async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.bookingId },
      include: {
        guest: true,
        room: { include: { roomType: true } },
        bookingServices: true,
        payments: true,
      },
    });

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Check hotel feature flag
    const hotel = await prisma.hotel.findUnique({
      where: { id: req.user.hotelId },
      select: { features: true, name: true },
    });

    const features = typeof hotel.features === 'string' ? JSON.parse(hotel.features) : hotel.features;
    if (!features?.whatsapp) {
      return res.status(400).json({ message: 'WhatsApp feature is disabled' });
    }

    // Build invoice message
    const servicesTotal = booking.bookingServices.reduce((s, sv) => s + sv.amount, 0);
    const balance = booking.totalAmount - booking.paidAmount;

    const message = [
      `*Invoice - ${hotel.name}*`,
      `Booking: ${booking.bookingNumber}`,
      `Guest: ${booking.guest.name}`,
      `Room: ${booking.room.number} (${booking.room.roomType.name})`,
      `Check-in: ${booking.actualCheckIn?.toLocaleDateString('en-IN') || '-'}`,
      `Check-out: ${booking.actualCheckOut?.toLocaleDateString('en-IN') || '-'}`,
      '',
      `Room Charges: ₹${booking.roomRate}`,
      ...(booking.bookingServices.length > 0
        ? booking.bookingServices.map((s) => `${s.serviceName}: ₹${s.amount}`)
        : []),
      '',
      `*Total: ₹${booking.totalAmount}*`,
      `Paid: ₹${booking.paidAmount}`,
      ...(balance > 0 ? [`*Balance: ₹${balance}*`] : ['*Fully Paid*']),
      '',
      'Thank you for staying with us!',
    ].join('\n');

    // TODO: Send via Twilio WhatsApp API
    // For now, return the message for client-side WhatsApp redirect
    const whatsappUrl = `https://wa.me/91${booking.guest.phone}?text=${encodeURIComponent(message)}`;

    res.json({ message: 'Invoice ready', whatsappUrl, invoiceText: message });
  } catch (err) { next(err); }
});

export default router;
