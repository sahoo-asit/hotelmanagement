import { useState } from 'react';
import { CreditCard, Search, IndianRupee, TrendingUp } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';

const mockPayments = [
  { id: 1, guest: 'Rajesh Kumar', room: '101', amount: 2500, method: 'UPI', status: 'PAID', date: '2024-01-15' },
  { id: 2, guest: 'Priya Sharma', room: '205', amount: 2800, method: 'Cash', status: 'PENDING', date: '2024-01-16' },
  { id: 3, guest: 'Amit Singh', room: '103', amount: 5200, method: 'UPI', status: 'PAID', date: '2024-01-14' },
  { id: 4, guest: 'Sunita Devi', room: '302', amount: 1800, method: 'Card', status: 'PARTIAL', date: '2024-01-17' },
];

export default function PaymentsPage() {
  const [search, setSearch] = useState('');
  const [payments] = useState(mockPayments);

  const totalCollected = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter((p) => p.status !== 'PAID').reduce((s, p) => s + p.amount, 0);

  const filtered = payments.filter((p) =>
    !search || p.guest.toLowerCase().includes(search.toLowerCase()) || p.room.includes(search)
  );

  return (
    <div className="space-y-4">
      <h1 className="page-title">Payments</h1>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card bg-emerald-50">
          <div className="flex items-center gap-2 mb-1">
            <IndianRupee className="w-4 h-4 text-emerald-600" />
            <span className="text-sm text-emerald-700">Collected</span>
          </div>
          <p className="text-xl font-bold text-emerald-700">₹{totalCollected.toLocaleString('en-IN')}</p>
        </div>
        <div className="card bg-amber-50">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-amber-600" />
            <span className="text-sm text-amber-700">Pending</span>
          </div>
          <p className="text-xl font-bold text-amber-700">₹{totalPending.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search payments..."
          className="input-field pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {filtered.map((payment) => (
          <div key={payment.id} className="card">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold">{payment.guest}</p>
                <p className="text-sm text-gray-500">Room {payment.room} • {payment.method}</p>
              </div>
              <StatusBadge status={payment.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">{payment.date}</span>
              <span className="font-bold text-lg">₹{payment.amount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
