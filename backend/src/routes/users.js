import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);
router.use(authorize('ADMIN'));

// Get all users for hotel
router.get('/', async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { hotelId: req.user.hotelId },
      select: { id: true, name: true, phone: true, role: true, active: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (err) { next(err); }
});

// Create user
router.post('/', async (req, res, next) => {
  try {
    const { name, phone, password, role } = req.body;
    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'Name, phone, and password required' });
    }
    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      return res.status(400).json({ message: 'Phone number already registered' });
    }
    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, phone, password: hashed, role: role || 'MANAGER', hotelId: req.user.hotelId },
      select: { id: true, name: true, phone: true, role: true, active: true },
    });
    res.status(201).json(user);
  } catch (err) { next(err); }
});

// Update user
router.put('/:id', async (req, res, next) => {
  try {
    const { name, phone, role, active } = req.body;
    const data = {};
    if (name) data.name = name;
    if (phone) data.phone = phone;
    if (role) data.role = role;
    if (typeof active === 'boolean') data.active = active;
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data,
      select: { id: true, name: true, phone: true, role: true, active: true },
    });
    res.json(user);
  } catch (err) { next(err); }
});

// Delete user
router.delete('/:id', async (req, res, next) => {
  try {
    await prisma.user.update({ where: { id: req.params.id }, data: { active: false } });
    res.json({ message: 'User deactivated' });
  } catch (err) { next(err); }
});

export default router;
