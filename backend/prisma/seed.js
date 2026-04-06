import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create hotel
  const hotel = await prisma.hotel.upsert({
    where: { slug: 'hotel-satkar' },
    update: {
      name: 'Hotel Satkar',
      slug: 'hotel-satkar',
      address: 'Nayagarh College Road, Infront of Rajeev Market, Nayagarh',
      phone: '06753-252266',
    },
    create: {
      name: 'Hotel Satkar',
      slug: 'hotel-satkar',
      address: 'Nayagarh College Road, Infront of Rajeev Market, Nayagarh',
      phone: '06753-252266',
      upiId: 'hotel@upi',
      features: { bookings: true, payments: true, whatsapp: false, reports: true },
    },
  });
  console.log('Hotel created:', hotel.name);

  // Create admin user (username: admin, password: admin123)
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: { name: 'Admin User', phone: '9000000001', role: 'ADMIN', hotelId: hotel.id, active: true, password: adminPassword },
    create: {
      name: 'Admin User',
      username: 'admin',
      phone: '9000000001',
      password: adminPassword,
      role: 'ADMIN',
      hotelId: hotel.id,
    },
  });
  console.log('Admin created: username=admin, password=admin123');

  // Create owner user (username: owner, password: owner123)
  const ownerPassword = await bcrypt.hash('owner123', 12);
  const owner = await prisma.user.upsert({
    where: { username: 'owner' },
    update: { name: 'Hotel Owner', phone: '9000000002', role: 'OWNER', hotelId: hotel.id, active: true, password: ownerPassword },
    create: {
      name: 'Hotel Owner',
      username: 'owner',
      phone: '9000000002',
      password: ownerPassword,
      role: 'OWNER',
      hotelId: hotel.id,
    },
  });
  console.log('Owner created: username=owner, password=owner123');

  // Create manager user (username: manager, password: manager123)
  const managerPassword = await bcrypt.hash('manager123', 12);
  const manager = await prisma.user.upsert({
    where: { username: 'manager' },
    update: { name: 'Ramesh Manager', phone: '9000000003', role: 'MANAGER', hotelId: hotel.id, active: true, password: managerPassword },
    create: {
      name: 'Ramesh Manager',
      username: 'manager',
      phone: '9000000003',
      password: managerPassword,
      role: 'MANAGER',
      hotelId: hotel.id,
    },
  });
  console.log('Manager created: username=manager, password=manager123');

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
  console.log('\nLogin credentials (Staff Only):');
  console.log('  Admin:   admin / admin123');
  console.log('  Owner:   owner / owner123');
  console.log('  Manager: manager / manager123');
  console.log('\nOr use mobile number as username:');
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
