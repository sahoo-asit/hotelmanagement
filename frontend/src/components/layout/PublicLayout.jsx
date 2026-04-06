import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { Hotel, Phone, MapPin, LogIn, User } from 'lucide-react';
import { HOTEL_CONFIG } from '../../config/hotel';
import { useAuth } from '../../context/AuthContext';

export default function PublicLayout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleBookClick = () => {
    if (user) {
      navigate('/book');
    } else {
      navigate('/login', { state: { from: '/book' } });
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur border-b border-gray-100 z-40">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-4 h-14">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Hotel className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-gray-900">{HOTEL_CONFIG.name}</span>
              <p className="text-[10px] text-gray-500 -mt-0.5">{HOTEL_CONFIG.city}</p>
            </div>
            <span className="font-bold text-gray-900 sm:hidden">{HOTEL_CONFIG.name}</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-4">
            <NavLink
              to="/our-rooms"
              className={({ isActive }) =>
                `text-sm font-medium px-3 py-1.5 rounded-lg ${isActive ? 'text-primary-600 bg-primary-50' : 'text-gray-600'}`
              }
            >
              Rooms
            </NavLink>
            {user ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-semibold px-4 py-2 rounded-xl"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            ) : (
              <button
                onClick={handleBookClick}
                className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-semibold px-4 py-2 rounded-xl"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8 px-4">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Hotel className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-white">{HOTEL_CONFIG.name}</span>
          </div>
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{HOTEL_CONFIG.address}</span>
          </div>
          <a href={`tel:${HOTEL_CONFIG.phone}`} className="flex items-center gap-2 text-sm hover:text-white">
            <Phone className="w-4 h-4" />
            <span>{HOTEL_CONFIG.phone}</span>
          </a>
          <p className="text-xs text-gray-500 pt-4 border-t border-gray-800">
            &copy; {new Date().getFullYear()} {HOTEL_CONFIG.name}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
