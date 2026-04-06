import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, BedDouble, Camera, Upload, Coffee, IndianRupee,
  FileText, Send, LogOut, Check, QrCode, Phone, Clock, Plus
} from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';

const mockBooking = {
  id: 1,
  guestName: 'Rajesh Kumar',
  phone: '9876543210',
  room: { number: '101', type: 'Deluxe' },
  status: 'CHECKED_IN',
  checkIn: '2024-01-15',
  checkOut: null,
  adults: 2,
  children: 1,
  roomRate: 2500,
  totalAmount: 5000,
  paidAmount: 2500,
  services: [
    { id: 1, name: 'Room Service - Dinner', amount: 500, date: '2024-01-15' },
    { id: 2, name: 'Laundry', amount: 200, date: '2024-01-16' },
  ],
  payments: [
    { id: 1, amount: 2500, method: 'UPI', date: '2024-01-15' },
  ],
  photoUrl: null,
  idProofUrl: null,
};

const quickServices = [
  { name: 'Room Service', icon: '🍽️', defaultAmount: 500 },
  { name: 'Laundry', icon: '👕', defaultAmount: 200 },
  { name: 'Extra Bed', icon: '🛏️', defaultAmount: 500 },
  { name: 'Breakfast', icon: '☕', defaultAmount: 300 },
  { name: 'Water Bottle', icon: '💧', defaultAmount: 20 },
  { name: 'Towel', icon: '🧺', defaultAmount: 50 },
];

export default function BookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(mockBooking);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [serviceAmount, setServiceAmount] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const idInputRef = useRef(null);

  const balance = booking.totalAmount - booking.paidAmount;
  const servicesTotal = booking.services.reduce((s, sv) => s + sv.amount, 0);

  const handleCheckIn = async () => {
    toast.success('Check-in Done ✅');
    setBooking((b) => ({ ...b, status: 'CHECKED_IN' }));
  };

  const handleCheckOut = async () => {
    if (balance > 0) {
      toast.error(`Pending balance: ₹${balance}. Collect payment first.`);
      return;
    }
    toast.success('Check-out Done ✅');
    setBooking((b) => ({ ...b, status: 'CHECKED_OUT' }));
  };

  const handleAddService = (name, amount) => {
    const newService = { id: Date.now(), name, amount: Number(amount), date: new Date().toISOString().split('T')[0] };
    setBooking((b) => ({
      ...b,
      services: [...b.services, newService],
      totalAmount: b.totalAmount + Number(amount),
    }));
    toast.success(`${name} added ✅`);
    setShowServiceModal(false);
    setServiceAmount('');
    setServiceName('');
  };

  const handlePayment = () => {
    const amt = Number(payAmount);
    if (!amt || amt <= 0) { toast.error('Enter valid amount'); return; }
    setBooking((b) => ({
      ...b,
      paidAmount: b.paidAmount + amt,
      payments: [...b.payments, { id: Date.now(), amount: amt, method: 'UPI', date: new Date().toISOString().split('T')[0] }],
    }));
    toast.success('Payment Received ✅');
    setShowPaymentModal(false);
    setPayAmount('');
  };

  const handleSendWhatsApp = () => {
    const msg = `Invoice - ${booking.guestName}\nRoom: ${booking.room.number}\nTotal: ₹${booking.totalAmount}\nPaid: ₹${booking.paidAmount}`;
    const url = `https://wa.me/91${booking.phone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="page-title">{booking.guestName}</h1>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <Phone className="w-3 h-3" /> {booking.phone}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      {/* Room & Dates */}
      <div className="card">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-gray-500">Room</p>
            <p className="font-semibold">{booking.room.number} ({booking.room.type})</p>
          </div>
          <div>
            <p className="text-gray-500">Guests</p>
            <p className="font-semibold">{booking.adults}A, {booking.children}C</p>
          </div>
          <div>
            <p className="text-gray-500">Check-in</p>
            <p className="font-semibold">{booking.checkIn}</p>
          </div>
          <div>
            <p className="text-gray-500">Check-out</p>
            <p className="font-semibold">{booking.checkOut || 'Not yet'}</p>
          </div>
        </div>
      </div>

      {/* Billing Summary */}
      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-3">Billing</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Room Charges</span>
            <span>₹{booking.roomRate.toLocaleString('en-IN')}</span>
          </div>
          {booking.services.map((s) => (
            <div key={s.id} className="flex justify-between">
              <span className="text-gray-500">{s.name}</span>
              <span>₹{s.amount.toLocaleString('en-IN')}</span>
            </div>
          ))}
          <div className="border-t pt-2 flex justify-between font-bold">
            <span>Total</span>
            <span>₹{booking.totalAmount.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-emerald-600">
            <span>Paid</span>
            <span>₹{booking.paidAmount.toLocaleString('en-IN')}</span>
          </div>
          {balance > 0 && (
            <div className="flex justify-between text-red-600 font-semibold">
              <span>Balance</span>
              <span>₹{balance.toLocaleString('en-IN')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons - Lifecycle */}
      {booking.status === 'BOOKED' && (
        <button onClick={handleCheckIn} className="btn-success">
          <Check className="w-5 h-5" /> Check-in Guest
        </button>
      )}

      {booking.status === 'CHECKED_IN' && (
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setShowServiceModal(true)} className="btn-secondary">
            <Coffee className="w-5 h-5" /> Add Service
          </button>
          <button onClick={() => setShowPaymentModal(true)} className="btn-primary">
            <IndianRupee className="w-5 h-5" /> Payment
          </button>
          <button onClick={handleSendWhatsApp} className="btn-secondary col-span-2">
            <Send className="w-5 h-5" /> Send WhatsApp Invoice
          </button>
          <button onClick={handleCheckOut} className="btn-danger col-span-2">
            <LogOut className="w-5 h-5" /> Check-out
          </button>
        </div>
      )}

      {booking.status === 'CHECKED_OUT' && (
        <div className="space-y-3">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
            <Check className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <p className="font-semibold text-emerald-800">Check-out Complete</p>
          </div>
          <button onClick={handleSendWhatsApp} className="btn-secondary">
            <Send className="w-5 h-5" /> Send WhatsApp Invoice
          </button>
        </div>
      )}

      {/* Add Service Modal */}
      <Modal isOpen={showServiceModal} onClose={() => setShowServiceModal(false)} title="Add Service">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {quickServices.map((s) => (
              <button
                key={s.name}
                onClick={() => { setServiceName(s.name); setServiceAmount(String(s.defaultAmount)); }}
                className={`p-3 rounded-xl border text-center text-sm transition-colors ${
                  serviceName === s.name ? 'border-primary-600 bg-primary-50' : 'border-gray-200 active:bg-gray-50'
                }`}
              >
                <span className="text-2xl block mb-1">{s.icon}</span>
                {s.name}
              </button>
            ))}
          </div>
          <div>
            <label className="label">Service Name</label>
            <input className="input-field" value={serviceName} onChange={(e) => setServiceName(e.target.value)} placeholder="Service name" />
          </div>
          <div>
            <label className="label">Amount (₹)</label>
            <input className="input-field" type="number" inputMode="numeric" value={serviceAmount} onChange={(e) => setServiceAmount(e.target.value)} placeholder="Amount" />
          </div>
          <button
            onClick={() => handleAddService(serviceName, serviceAmount)}
            disabled={!serviceName || !serviceAmount}
            className="btn-primary"
          >
            <Plus className="w-5 h-5" /> Add Service
          </button>
        </div>
      </Modal>

      {/* Payment Modal */}
      <Modal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)} title="Collect Payment">
        <div className="space-y-4">
          <div className="text-center bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Balance Due</p>
            <p className="text-3xl font-bold text-red-600">₹{balance.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <label className="label">Amount to Collect (₹)</label>
            <input
              className="input-field text-center text-xl font-bold"
              type="number"
              inputMode="numeric"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[balance, Math.round(balance / 2), 1000].filter((v) => v > 0).map((amt) => (
              <button
                key={amt}
                onClick={() => setPayAmount(String(amt))}
                className="py-2 rounded-xl border border-gray-200 text-sm font-medium active:bg-gray-50"
              >
                ₹{amt.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
          <button onClick={handlePayment} className="btn-success">
            <Check className="w-5 h-5" /> Mark as Paid
          </button>
          <button
            onClick={() => {
              setShowPaymentModal(false);
              setShowQR(true);
            }}
            className="btn-secondary"
          >
            <QrCode className="w-5 h-5" /> Show UPI QR
          </button>
        </div>
      </Modal>

      {/* UPI QR Modal */}
      <Modal isOpen={showQR} onClose={() => setShowQR(false)} title="UPI Payment" size="sm">
        <div className="text-center space-y-4">
          <p className="text-sm text-gray-500">Scan to pay</p>
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 inline-block mx-auto">
            <div className="w-48 h-48 bg-gray-100 rounded-xl flex items-center justify-center">
              <QrCode className="w-20 h-20 text-gray-300" />
            </div>
          </div>
          <p className="text-2xl font-bold">₹{(payAmount || balance).toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-400">UPI QR will be generated from your hotel UPI ID</p>
          <button
            onClick={() => {
              setShowQR(false);
              handlePayment();
            }}
            className="btn-success"
          >
            <Check className="w-5 h-5" /> Payment Received
          </button>
        </div>
      </Modal>
    </div>
  );
}
