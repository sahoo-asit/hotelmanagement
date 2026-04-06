import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ message: 'Phone and password required' });
    }
    const user = await prisma.user.findUnique({
      where: { phone },
      include: { hotel: { select: { id: true, name: true, slug: true } } },
    });
    if (!user || !user.active) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { userId: user.id, role: user.role, hotelId: user.hotelId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        hotelId: user.hotelId,
        hotel: user.hotel,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Customer login (no password, just phone + optional name)
router.post('/customer-login', async (req, res, next) => {
  try {
    const { phone, name } = req.body;
    if (!phone || phone.length !== 10) {
      return res.status(400).json({ message: 'Valid 10-digit phone required' });
    }

    // Get default hotel (first hotel in system)
    const hotel = await prisma.hotel.findFirst();
    if (!hotel) {
      return res.status(500).json({ message: 'Hotel not configured' });
    }

    // Find existing guest by phone
    let guest = await prisma.guest.findFirst({
      where: { phone, hotelId: hotel.id },
    });

    if (!guest) {
      // New guest - need name
      if (!name) {
        return res.json({ isNew: true, user: null });
      }
      // Create new guest
      guest = await prisma.guest.create({
        data: {
          name,
          phone,
          hotelId: hotel.id,
        },
      });
    }

    // Return guest info (no JWT for customers)
    res.json({
      isNew: false,
      user: {
        id: guest.id,
        name: guest.name,
        phone: guest.phone,
        role: 'CUSTOMER',
        isCustomer: true,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Get current user
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, phone: true, role: true, hotelId: true, hotel: { select: { id: true, name: true, slug: true } } },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// Change password
router.put('/change-password', authenticate, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: req.user.id }, data: { password: hashed } });
    res.json({ message: 'Password updated' });
  } catch (err) {
    next(err);
  }
});

export default router;
