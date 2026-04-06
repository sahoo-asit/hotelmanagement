import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Filter, CalendarCheck } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'BOOKED', label: 'Booked' },
  { key: 'CHECKED_IN', label: 'Active' },
  { key: 'CHECKED_OUT', label: 'Done' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

const mockBookings = [
  { id: 1, guestName: 'Rajesh Kumar', phone: '9876543210', room: '101', status: 'CHECKED_IN', checkIn: '2024-01-15', amount: 3500 },
  { id: 2, guestName: 'Priya Sharma', phone: '9876543211', room: '205', status: 'BOOKED', checkIn: '2024-01-16', amount: 2800 },
  { id: 3, guestName: 'Amit Singh', phone: '9876543212', room: '103', status: 'CHECKED_OUT', checkIn: '2024-01-14', amount: 5200 },
  { id: 4, guestName: 'Sunita Devi', phone: '9876543213', room: '302', status: 'BOOKED', checkIn: '2024-01-17', amount: 1800 },
];

export default function BookingsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('status') || 'all');
  const [search, setSearch] = useState('');
  const [bookings, setBookings] = useState(mockBookings);

  const filtered = bookings.filter((b) => {
    const matchTab = activeTab === 'all' || b.status === activeTab;
    const matchSearch = !search || b.guestName.toLowerCase().includes(search.toLowerCase()) || b.room.includes(search);
    return matchTab && matchSearch;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="page-title">Bookings</h1>
        <button onClick={() => navigate('/bookings/new')} className="bg-primary-600 text-white p-2.5 rounded-xl active:bg-primary-700">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search guest or room..."
          className="input-field pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 active:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No bookings found" message="Create a new booking to get started" />
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => (
            <button
              key={booking.id}
              onClick={() => navigate(`/bookings/${booking.id}`)}
              className="card w-full text-left active:scale-[0.98] transition-transform"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-gray-900">{booking.guestName}</p>
                  <p className="text-sm text-gray-500">{booking.phone}</p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Room {booking.room}</span>
                <span className="font-semibold text-gray-900">₹{booking.amount.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Check-in: {booking.checkIn}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
