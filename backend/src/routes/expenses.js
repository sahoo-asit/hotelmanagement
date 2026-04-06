import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

// Get expenses
router.get('/', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const where = { hotelId: req.user.hotelId };
    if (startDate && endDate) {
      where.date = { gte: new Date(startDate), lte: new Date(endDate) };
    }
    const expenses = await prisma.expense.findMany({
      where,
      orderBy: { date: 'desc' },
    });
    res.json(expenses);
  } catch (err) { next(err); }
});

// Create expense
router.post('/', authorize('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { category, description, amount, date } = req.body;
    const expense = await prisma.expense.create({
      data: {
        category,
        description,
        amount,
        date: date ? new Date(date) : new Date(),
        hotelId: req.user.hotelId,
      },
    });
    res.status(201).json(expense);
  } catch (err) { next(err); }
});

export default router;
