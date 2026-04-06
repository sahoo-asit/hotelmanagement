import { useState } from 'react';
import { BarChart3, TrendingUp, IndianRupee, BedDouble, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const revenueData = [
  { name: 'Mon', revenue: 12000 },
  { name: 'Tue', revenue: 18000 },
  { name: 'Wed', revenue: 15000 },
  { name: 'Thu', revenue: 22000 },
  { name: 'Fri', revenue: 28000 },
  { name: 'Sat', revenue: 35000 },
  { name: 'Sun', revenue: 30000 },
];

const occupancyData = [
  { name: 'Occupied', value: 12, color: '#3b82f6' },
  { name: 'Available', value: 6, color: '#10b981' },
  { name: 'Maintenance', value: 2, color: '#f59e0b' },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState('week');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Reports</h1>
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          {['week', 'month', 'year'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                period === p ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <div className="flex items-center gap-2 mb-1">
            <IndianRupee className="w-4 h-4 text-emerald-600" />
            <span className="text-xs text-gray-500">Revenue</span>
          </div>
          <p className="text-xl font-bold">₹1,60,000</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">+12% vs last week</p>
        </div>
        <div className="card">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <span className="text-xs text-gray-500">Profit</span>
          </div>
          <p className="text-xl font-bold">₹1,34,000</p>
          <p className="text-xs text-purple-600 font-medium mt-1">84% margin</p>
        </div>
        <div className="card">
          <div className="flex items-center gap-2 mb-1">
            <BedDouble className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-gray-500">Occupancy</span>
          </div>
          <p className="text-xl font-bold">60%</p>
          <p className="text-xs text-blue-600 font-medium mt-1">12/20 rooms</p>
        </div>
        <div className="card">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-orange-600" />
            <span className="text-xs text-gray-500">Bookings</span>
          </div>
          <p className="text-xl font-bold">24</p>
          <p className="text-xs text-orange-600 font-medium mt-1">This week</p>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-4">Revenue Trend</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Occupancy Chart */}
      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-4">Room Status</h3>
        <div className="h-48 flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={occupancyData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                {occupancyData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
          {occupancyData.map((d) => (
            <div key={d.name} className="flex items-center gap-1.5 text-xs">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
              <span className="text-gray-600">{d.name} ({d.value})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
