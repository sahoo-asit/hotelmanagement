import { useState } from 'react';
import { Hotel, CreditCard, ToggleLeft, ToggleRight, Save, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../lib/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { isAdmin, isManager } = useAuth();
  const [hotelName, setHotelName] = useState('My Hotel');
  const [upiId, setUpiId] = useState('hotel@upi');
  const [features, setFeatures] = useState({
    bookings: true,
    payments: true,
    whatsapp: false,
    reports: true,
  });
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' });

  const toggleFeature = (key) => {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveHotel = () => {
    toast.success('Hotel settings saved ✅');
  };

  const handleSaveUPI = () => {
    if (!upiId) { toast.error('Enter UPI ID'); return; }
    toast.success('UPI ID updated ✅');
  };

  const handleChangePassword = async () => {
    if (isManager) {
      toast.error('Managers are not allowed to change passwords');
      return;
    }
    if (!passwordForm.current || !passwordForm.newPass) { toast.error('Fill all fields'); return; }
    if (passwordForm.newPass !== passwordForm.confirm) { toast.error('Passwords do not match'); return; }
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.current,
        newPassword: passwordForm.newPass,
      });
      toast.success('Password changed ✅');
      setPasswordForm({ current: '', newPass: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="page-title">Settings</h1>

      {/* Hotel Info */}
      {isAdmin && (
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <Hotel className="w-5 h-5 text-primary-600" />
            <h2 className="font-semibold">Hotel Information</h2>
          </div>
          <div>
            <label className="label">Hotel Name</label>
            <input className="input-field" value={hotelName} onChange={(e) => setHotelName(e.target.value)} />
          </div>
          <button onClick={handleSaveHotel} className="btn-primary">
            <Save className="w-5 h-5" /> Save
          </button>
        </div>
      )}

      {/* UPI Settings */}
      {isAdmin && (
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-600" />
            <h2 className="font-semibold">UPI Payment</h2>
          </div>
          <div>
            <label className="label">UPI ID</label>
            <input className="input-field" value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@upi" />
          </div>
          <p className="text-xs text-gray-400">This UPI ID will be used for generating payment QR codes</p>
          <button onClick={handleSaveUPI} className="btn-primary">
            <Save className="w-5 h-5" /> Save UPI ID
          </button>
        </div>
      )}

      {/* Feature Flags */}
      {isAdmin && (
        <div className="card space-y-4">
          <h2 className="font-semibold">Feature Flags</h2>
          <p className="text-sm text-gray-500">Enable or disable features for your hotel</p>
          {Object.entries(features).map(([key, enabled]) => (
            <div key={key} className="flex items-center justify-between py-2">
              <span className="font-medium capitalize">{key}</span>
              <button onClick={() => toggleFeature(key)}>
                {enabled ? (
                  <ToggleRight className="w-8 h-8 text-primary-600" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-gray-300" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Change Password */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <Key className="w-5 h-5 text-orange-600" />
          <h2 className="font-semibold">Change Password</h2>
        </div>
        {isManager ? (
          <p className="text-sm text-gray-500">Managers cannot change passwords. Ask admin to update your username or password.</p>
        ) : (
          <>
            <div>
              <label className="label">Current Password</label>
              <input className="input-field" type="password" value={passwordForm.current} onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })} />
            </div>
            <div>
              <label className="label">New Password</label>
              <input className="input-field" type="password" value={passwordForm.newPass} onChange={(e) => setPasswordForm({ ...passwordForm, newPass: e.target.value })} />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input className="input-field" type="password" value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} />
            </div>
            <button onClick={handleChangePassword} className="btn-primary">
              <Key className="w-5 h-5" /> Update Password
            </button>
          </>
        )}
      </div>
    </div>
  );
}
