import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Hotel, LogIn, User, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { HOTEL_CONFIG } from '../config/hotel';
import { BilingualInline, BilingualLabel, BilingualText } from '../components/ui/BilingualText';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      toast.error('Enter username/mobile and password');
      return;
    }
    setLoading(true);
    try {
      await login(identifier.trim(), password);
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
        <Link to="/" className="inline-flex items-center gap-2 text-white/80 mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" />
          <span>
            Back to Home
            <span className="block text-[11px] text-white/70">ମୂଳ ପୃଷ୍ଠାକୁ ଫେରନ୍ତୁ</span>
          </span>
        </Link>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Hotel className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">{HOTEL_CONFIG.name}</h1>
          <BilingualText
            en="Staff Login"
            od="କର୍ମଚାରୀ ଲଗଇନ୍"
            className="text-primary-200 text-sm mt-1"
            enClassName=""
            odClassName="text-xs text-primary-200/90 mt-0.5"
          />
        </div>

        <form onSubmit={handleLogin} className="bg-white rounded-2xl p-6 shadow-xl space-y-4">
          <div className="text-center mb-2">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <User className="w-6 h-6 text-primary-600" />
            </div>
            <BilingualText
              en="Sign in to continue"
              od="ଅଗ୍ରଗତି ପାଇଁ ସାଇନ୍ ଇନ୍ କରନ୍ତୁ"
              className="font-semibold text-gray-800"
              enClassName=""
              odClassName="text-xs text-gray-500 mt-0.5"
            />
            <BilingualText
              en="Use your username or mobile number"
              od="ଆପଣଙ୍କର ୟୁଜରନେମ୍ କିମ୍ବା ମୋବାଇଲ୍ ନମ୍ବର ବ୍ୟବହାର କରନ୍ତୁ"
              className="text-xs text-gray-500 mt-1"
              enClassName=""
              odClassName="text-[11px] text-gray-500 mt-0.5"
            />
          </div>

          <div>
            <BilingualLabel en="Username or Mobile" od="ୟୁଜରନେମ୍ କିମ୍ବା ମୋବାଇଲ୍" />
            <input
              className="input-field"
              placeholder="Enter username or mobile"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              autoFocus
            />
          </div>

          <div>
            <BilingualLabel en="Password" od="ପାସୱାର୍ଡ" />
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
                <BilingualInline en="Staff Login" od="କର୍ମଚାରୀ ଲଗଇନ୍" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-primary-200 text-xs mt-6">
          Need help? Call {HOTEL_CONFIG.phone}
          <span className="block text-[11px] text-primary-200/90 mt-0.5">ସହଯୋଗ ଆବଶ୍ୟକ? ଫୋନ୍ କରନ୍ତୁ {HOTEL_CONFIG.phone}</span>
        </p>
      </div>
    </div>
  );
}
