import { useState } from 'react';
import { Search, Users, Phone, Calendar } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';

const mockGuests = [
  { id: 1, name: 'Rajesh Kumar', phone: '9876543210', visits: 3, lastVisit: '2024-01-15' },
  { id: 2, name: 'Priya Sharma', phone: '9876543211', visits: 1, lastVisit: '2024-01-10' },
  { id: 3, name: 'Amit Singh', phone: '9876543212', visits: 5, lastVisit: '2024-01-14' },
  { id: 4, name: 'Sunita Devi', phone: '9876543213', visits: 2, lastVisit: '2024-01-12' },
];

export default function GuestsPage() {
  const [search, setSearch] = useState('');
  const [guests] = useState(mockGuests);

  const filtered = guests.filter((g) =>
    !search || g.name.toLowerCase().includes(search.toLowerCase()) || g.phone.includes(search)
  );

  return (
    <div className="space-y-4">
      <h1 className="page-title">Guests</h1>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or phone..."
          className="input-field pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          inputMode="search"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No guests found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((guest) => (
            <div key={guest.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{guest.name}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" /> {guest.phone}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-primary-600">{guest.visits} visits</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3" /> {guest.lastVisit}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
