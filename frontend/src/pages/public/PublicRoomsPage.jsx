import { Link } from 'react-router-dom';
import { BedDouble, Users, Wifi, Wind } from 'lucide-react';

const rooms = [
  { id: 1, type: 'Standard Room', price: 1500, maxGuests: 2, desc: 'Comfortable room with AC, TV, and attached bathroom', amenities: ['AC', 'TV', 'WiFi', 'Bathroom'], available: 5 },
  { id: 2, type: 'Deluxe Room', price: 2500, maxGuests: 3, desc: 'Spacious room with premium amenities and city view', amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Bathroom'], available: 3 },
  { id: 3, type: 'Suite', price: 4000, maxGuests: 4, desc: 'Luxury suite with separate living area and premium amenities', amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Living Area', 'Bathroom'], available: 2 },
];

export default function PublicRoomsPage() {
  return (
    <div className="px-4 py-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-1">Our Rooms</h1>
      <p className="text-gray-500 text-sm mb-6">Choose from our selection of comfortable rooms</p>

      <div className="space-y-4">
        {rooms.map((room) => (
          <div key={room.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Room image placeholder */}
            <div className="h-40 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
              <BedDouble className="w-16 h-16 text-primary-400" />
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-bold text-lg">{room.type}</h3>
                  <p className="text-sm text-gray-500">{room.desc}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 my-3 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Up to {room.maxGuests}</span>
                <span className="flex items-center gap-1"><Wifi className="w-3.5 h-3.5" /> Free WiFi</span>
                <span className="flex items-center gap-1"><Wind className="w-3.5 h-3.5" /> AC</span>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {room.amenities.map((a) => (
                  <span key={a} className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600">{a}</span>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-primary-600">₹{room.price.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-gray-400 ml-1">/night</span>
                </div>
                <Link
                  to={`/book?type=${room.id}`}
                  className="bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
                >
                  Book Now
                </Link>
              </div>
              <p className="text-xs text-emerald-600 mt-2">{room.available} rooms available</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
