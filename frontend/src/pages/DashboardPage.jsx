import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CalendarCheck, BedDouble, IndianRupee, Users, TrendingUp,
  ArrowRight, Plus, Clock, AlertCircle
} from 'lucide-react';

export default function DashboardPage() {
  const { user, isAdmin, isOwner, isManager } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    availableRooms: 0,
    totalRooms: 0,
    todayRevenue: 0,
    monthRevenue: 0,
    occupancyRate: 0,
    pendingCheckouts: 0,
  });

  useEffect(() => {
    // TODO: Fetch from analyticsAPI.dashboard()
    setStats({
      totalBookings: 24,
      activeBookings: 8,
      availableRooms: 12,
      totalRooms: 20,
      todayRevenue: 15600,
      monthRevenue: 245000,
      occupancyRate: 60,
      pendingCheckouts: 3,
    });
  }, []);

  const StatCard = ({ icon: Icon, label, value, subtext, color, onClick }) => (
    <button
      onClick={onClick}
      className="card flex items-start gap-3 text-left w-full active:scale-[0.98] transition-transform"
    >
      <div className={`p-2.5 rounded-xl ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
        {subtext && <p className="text-xs text-gray-400 mt-0.5">{subtext}</p>}
      </div>
      <ArrowRight className="w-4 h-4 text-gray-300 mt-1" />
    </button>
  );

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="page-title">Hello, {user?.name?.split(' ')[0]}!</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Quick Actions (Manager) */}
      {(isManager || isAdmin) && (
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/bookings/new')}
            className="bg-primary-600 text-white rounded-2xl p-4 flex flex-col items-center gap-2 active:bg-primary-700 transition-colors"
          >
            <Plus className="w-6 h-6" />
            <span className="text-sm font-semibold">New Booking</span>
          </button>
          <button
            onClick={() => navigate('/bookings?status=CHECKED_IN')}
            className="bg-emerald-600 text-white rounded-2xl p-4 flex flex-col items-center gap-2 active:bg-emerald-700 transition-colors"
          >
            <Clock className="w-6 h-6" />
            <span className="text-sm font-semibold">Active Stays</span>
          </button>
        </div>
      )}

      {/* Alert Banner */}
      {stats.pendingCheckouts > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800">
            <strong>{stats.pendingCheckouts}</strong> checkout(s) pending today
          </p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <StatCard
          icon={CalendarCheck}
          label="Active Bookings"
          value={stats.activeBookings}
          subtext={`${stats.totalBookings} total`}
          color="bg-blue-100 text-blue-600"
          onClick={() => navigate('/bookings')}
        />
        <StatCard
          icon={BedDouble}
          label="Available Rooms"
          value={`${stats.availableRooms}/${stats.totalRooms}`}
          subtext={`${stats.occupancyRate}% occupied`}
          color="bg-emerald-100 text-emerald-600"
          onClick={() => navigate('/rooms')}
        />
        {(isAdmin || isOwner) && (
          <>
            <StatCard
              icon={IndianRupee}
              label="Today's Revenue"
              value={`₹${stats.todayRevenue.toLocaleString('en-IN')}`}
              subtext={`₹${stats.monthRevenue.toLocaleString('en-IN')} this month`}
              color="bg-purple-100 text-purple-600"
              onClick={() => navigate('/reports')}
            />
            <StatCard
              icon={TrendingUp}
              label="Occupancy Rate"
              value={`${stats.occupancyRate}%`}
              color="bg-orange-100 text-orange-600"
              onClick={() => navigate('/reports')}
            />
          </>
        )}
        {isManager && (
          <StatCard
            icon={Users}
            label="Guests Today"
            value={stats.activeBookings}
            color="bg-purple-100 text-purple-600"
            onClick={() => navigate('/guests')}
          />
        )}
      </div>

      {/* Recent Activity placeholder */}
      <div className="card">
        <h2 className="font-semibold text-gray-700 mb-3">Recent Activity</h2>
        <div className="space-y-3">
          {[
            { text: 'Room 101 - Check-in completed', time: '10 min ago', color: 'bg-emerald-500' },
            { text: 'New booking - Rajesh Kumar', time: '25 min ago', color: 'bg-blue-500' },
            { text: 'Payment received - ₹2,500', time: '1 hour ago', color: 'bg-purple-500' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${item.color} flex-shrink-0`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 truncate">{item.text}</p>
                <p className="text-xs text-gray-400">{item.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
