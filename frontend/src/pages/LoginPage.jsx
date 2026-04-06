import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Hotel, LogIn, Phone, User, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { HOTEL_CONFIG } from '../config/hotel';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login, loginCustomer, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';
  
  const [mode, setMode] = useState('customer'); // 'customer' or 'staff'
  const [step, setStep] = useState(1); // 1: phone, 2: name (for new customer)
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    if (user) {
      // Redirect based on role
      if (user.role && ['ADMIN', 'OWNER', 'MANAGER'].includes(user.role)) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    }
  }, [user, navigate, from]);

  // Customer login - just mobile number
  const handleCustomerLogin = async (e) => {
    e.preventDefault();
    
    if (phone.length !== 10) {
      toast.error('Enter valid 10-digit mobile number');
      return;
    }

    setLoading(true);
    try {
      // Check if user exists
      const result = await loginCustomer(phone, isNewUser ? name : null);
      
      if (result.isNew && !isNewUser) {
        // New user - ask for name
        setIsNewUser(true);
        setStep(2);
        setLoading(false);
        return;
      }
      
      toast.success(`Welcome${result.user?.name ? ', ' + result.user.name : ''}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Staff login - phone + password
  const handleStaffLogin = async (e) => {
    e.preventDefault();
    if (!phone || !password) {
      toast.error('Enter phone and password');
      return;
    }
    setLoading(true);
    try {
      await login(phone, password);
      toast.success('Welcome!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-600 to-primary-800 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Back button */}
        <Link to="/" className="inline-flex items-center gap-2 text-white/80 mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        {/* Logo */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Hotel className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">{HOTEL_CONFIG.name}</h1>
          <p className="text-primary-200 text-sm mt-1">
            {mode === 'customer' ? 'Login to book your stay' : 'Staff Login'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-white/10 rounded-xl p-1 mb-4">
          <button
            type="button"
            onClick={() => { setMode('customer'); setStep(1); setIsNewUser(false); }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              mode === 'customer' ? 'bg-white text-primary-700' : 'text-white/80'
            }`}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => { setMode('staff'); setStep(1); }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
              mode === 'staff' ? 'bg-white text-primary-700' : 'text-white/80'
            }`}
          >
            Staff
          </button>
        </div>

        {/* Customer Login Form */}
        {mode === 'customer' && (
          <form onSubmit={handleCustomerLogin} className="bg-white rounded-2xl p-6 shadow-xl space-y-4">
            {step === 1 && (
              <>
                <div className="text-center mb-2">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Phone className="w-6 h-6 text-primary-600" />
                  </div>
                  <h2 className="font-semibold text-gray-800">Enter Mobile Number</h2>
                  <p className="text-xs text-gray-500 mt-1">We'll use this to identify you</p>
                </div>
                <div>
                  <input
                    type="tel"
                    className="input-field text-center text-xl tracking-wider"
                    placeholder="10-digit mobile"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    autoComplete="tel"
                    inputMode="numeric"
                    autoFocus
                  />
                  {phone && phone.length !== 10 && (
                    <p className="text-xs text-red-500 mt-1 text-center">Enter 10-digit number</p>
                  )}
                </div>
              </>
            )}

            {step === 2 && isNewUser && (
              <>
                <div className="text-center mb-2">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <User className="w-6 h-6 text-green-600" />
                  </div>
                  <h2 className="font-semibold text-gray-800">Welcome, New Guest!</h2>
                  <p className="text-xs text-gray-500 mt-1">Please enter your name</p>
                </div>
                <div>
                  <input
                    type="text"
                    className="input-field text-center text-lg"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                  />
                </div>
                <button
                  type="button"
                  onClick={() => { setStep(1); setIsNewUser(false); }}
                  className="text-sm text-gray-500 w-full text-center"
                >
                  ← Change number ({phone})
                </button>
              </>
            )}

            <button 
              type="submit" 
              disabled={loading || phone.length !== 10 || (step === 2 && !name.trim())} 
              className="btn-primary w-full"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  {step === 1 ? 'Continue' : 'Start Booking'}
                </>
              )}
            </button>

            <p className="text-xs text-gray-400 text-center">
              No OTP required. Quick & easy login.
            </p>
          </form>
        )}

        {/* Staff Login Form */}
        {mode === 'staff' && (
          <form onSubmit={handleStaffLogin} className="bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <div>
              <label className="label">Phone Number</label>
              <input
                type="tel"
                className="input-field"
                placeholder="Staff phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                autoComplete="tel"
                inputMode="numeric"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-12"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Staff Login
                </>
              )}
            </button>
          </form>
        )}

        {/* Contact */}
        <p className="text-center text-primary-200 text-xs mt-6">
          Need help? Call {HOTEL_CONFIG.phone}
        </p>
      </div>
    </div>
  );
}
