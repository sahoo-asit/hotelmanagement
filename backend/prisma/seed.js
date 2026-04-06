import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create hotel
  const hotel = await prisma.hotel.upsert({
    where: { slug: 'my-hotel' },
    update: {},
    create: {
      name: 'My Hotel',
      slug: 'my-hotel',
      address: 'Main Road, City, State - 000000',
      phone: '9999999999',
      upiId: 'hotel@upi',
      features: { bookings: true, payments: true, whatsapp: false, reports: true },
    },
  });
  console.log('Hotel created:', hotel.name);

  // Create admin user (phone: 9000000001, password: admin123)
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { phone: '9000000001' },
    update: {},
    create: {
      name: 'Admin User',
      phone: '9000000001',
      password: adminPassword,
      role: 'ADMIN',
      hotelId: hotel.id,
    },
  });
  console.log('Admin created:', admin.name, '(phone: 9000000001, pass: admin123)');

  // Create owner user
  const ownerPassword = await bcrypt.hash('owner123', 12);
  const owner = await prisma.user.upsert({
    where: { phone: '9000000002' },
    update: {},
    create: {
      name: 'Hotel Owner',
      phone: '9000000002',
      password: ownerPassword,
      role: 'OWNER',
      hotelId: hotel.id,
    },
  });
  console.log('Owner created:', owner.name, '(phone: 9000000002, pass: owner123)');

  // Create manager user
  const managerPassword = await bcrypt.hash('manager123', 12);
  const manager = await prisma.user.upsert({
    where: { phone: '9000000003' },
    update: {},
    create: {
      name: 'Ramesh Manager',
      phone: '9000000003',
      password: managerPassword,
      role: 'MANAGER',
      hotelId: hotel.id,
    },
  });
  console.log('Manager created:', manager.name, '(phone: 9000000003, pass: manager123)');

  // Create room types
  const standard = await prisma.roomType.create({
    data: {
      name: 'Standard',
      description: 'Comfortable room with AC, TV, and attached bathroom',
      basePrice: 1500,
      maxGuests: 2,
      amenities: ['AC', 'TV', 'WiFi', 'Bathroom'],
      hotelId: hotel.id,
    },
  });

  const deluxe = await prisma.roomType.create({
    data: {
      name: 'Deluxe',
      description: 'Spacious room with premium amenities and city view',
      basePrice: 2500,
      maxGuests: 3,
      amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Bathroom', 'City View'],
      hotelId: hotel.id,
    },
  });

  const suite = await prisma.roomType.create({
    data: {
      name: 'Suite',
      description: 'Luxury suite with separate living area',
      basePrice: 4000,
      maxGuests: 4,
      amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Living Area', 'Bathroom', 'Balcony'],
      hotelId: hotel.id,
    },
  });
  console.log('Room types created: Standard, Deluxe, Suite');

  // Create rooms
  const rooms = [
    { number: '101', floor: 1, roomTypeId: standard.id },
    { number: '102', floor: 1, roomTypeId: standard.id },
    { number: '103', floor: 1, roomTypeId: standard.id },
    { number: '104', floor: 1, roomTypeId: standard.id },
    { number: '201', floor: 2, roomTypeId: deluxe.id },
    { number: '202', floor: 2, roomTypeId: deluxe.id },
    { number: '203', floor: 2, roomTypeId: deluxe.id },
    { number: '301', floor: 3, roomTypeId: suite.id },
    { number: '302', floor: 3, roomTypeId: suite.id },
    { number: '303', floor: 3, roomTypeId: suite.id },
  ];

  for (const room of rooms) {
    await prisma.room.upsert({
      where: { number_hotelId: { number: room.number, hotelId: hotel.id } },
      update: {},
      create: { ...room, hotelId: hotel.id },
    });
  }
  console.log(`${rooms.length} rooms created`);

  // Create service types
  const serviceTypes = [
    { name: 'Room Service', icon: '🍽️', defaultPrice: 500 },
    { name: 'Laundry', icon: '👕', defaultPrice: 200 },
    { name: 'Extra Bed', icon: '🛏️', defaultPrice: 500 },
    { name: 'Breakfast', icon: '☕', defaultPrice: 300 },
    { name: 'Water Bottle', icon: '💧', defaultPrice: 20 },
    { name: 'Towel', icon: '🧺', defaultPrice: 50 },
  ];

  for (const svc of serviceTypes) {
    await prisma.serviceType.create({
      data: { ...svc, hotelId: hotel.id },
    });
  }
  console.log(`${serviceTypes.length} service types created`);

  console.log('\n✅ Seed complete!');
  console.log('\nLogin credentials:');
  console.log('  Admin:   9000000001 / admin123');
  console.log('  Owner:   9000000002 / owner123');
  console.log('  Manager: 9000000003 / manager123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
