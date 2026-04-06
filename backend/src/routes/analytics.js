import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

// Dashboard stats
router.get('/dashboard', async (req, res, next) => {
  try {
    const hotelId = req.user.hotelId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [totalRooms, availableRooms, activeBookings, totalBookings, todayPayments, monthPayments, todayExpenses] = await Promise.all([
      prisma.room.count({ where: { hotelId } }),
      prisma.room.count({ where: { hotelId, status: 'AVAILABLE' } }),
      prisma.booking.count({ where: { hotelId, status: 'CHECKED_IN' } }),
      prisma.booking.count({ where: { hotelId } }),
      prisma.payment.aggregate({ where: { booking: { hotelId }, createdAt: { gte: today }, status: 'PAID' }, _sum: { amount: true } }),
      prisma.payment.aggregate({ where: { booking: { hotelId }, createdAt: { gte: monthStart }, status: 'PAID' }, _sum: { amount: true } }),
      prisma.expense.aggregate({ where: { hotelId, date: { gte: today } }, _sum: { amount: true } }),
    ]);

    const occupiedRooms = totalRooms - availableRooms;
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    const pendingCheckouts = await prisma.booking.count({
      where: { hotelId, status: 'CHECKED_IN', checkOutDate: { lte: new Date() } },
    });

    res.json({
      totalRooms,
      availableRooms,
      occupiedRooms,
      occupancyRate,
      activeBookings,
      totalBookings,
      todayRevenue: todayPayments._sum.amount || 0,
      monthRevenue: monthPayments._sum.amount || 0,
      todayExpenses: todayExpenses._sum.amount || 0,
      pendingCheckouts,
    });
  } catch (err) { next(err); }
});

// Revenue report
router.get('/revenue', authorize('ADMIN', 'OWNER'), async (req, res, next) => {
  try {
    const { period = 'week' } = req.query;
    const hotelId = req.user.hotelId;
    let startDate = new Date();

    if (period === 'week') startDate.setDate(startDate.getDate() - 7);
    else if (period === 'month') startDate.setMonth(startDate.getMonth() - 1);
    else if (period === 'year') startDate.setFullYear(startDate.getFullYear() - 1);

    const payments = await prisma.payment.findMany({
      where: { booking: { hotelId }, createdAt: { gte: startDate }, status: 'PAID' },
      select: { amount: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const expenses = await prisma.expense.findMany({
      where: { hotelId, date: { gte: startDate } },
      select: { amount: true, date: true, category: true },
      orderBy: { date: 'asc' },
    });

    const totalRevenue = payments.reduce((s, p) => s + p.amount, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

    res.json({
      totalRevenue,
      totalExpenses,
      profit: totalRevenue - totalExpenses,
      payments,
      expenses,
    });
  } catch (err) { next(err); }
});

// Occupancy report
router.get('/occupancy', authorize('ADMIN', 'OWNER'), async (req, res, next) => {
  try {
    const hotelId = req.user.hotelId;
    const rooms = await prisma.room.groupBy({
      by: ['status'],
      where: { hotelId },
      _count: true,
    });
    res.json(rooms);
  } catch (err) { next(err); }
});

export default router;
