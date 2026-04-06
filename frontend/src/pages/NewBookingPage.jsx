import { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, User, MapPin, Users, BedDouble, CreditCard, Check, Camera, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { INDIAN_STATES, ODISHA_DISTRICTS, COUNTRIES, PAYMENT_METHODS } from '../data/locations';
import PhotoCapture from '../components/ui/PhotoCapture';

const STEPS = [
  { id: 1, label: 'Basic', icon: User },
  { id: 2, label: 'Address', icon: MapPin },
  { id: 3, label: 'Guests', icon: Users },
  { id: 4, label: 'Room', icon: BedDouble },
  { id: 5, label: 'Payment', icon: CreditCard },
];

const mockRooms = [
  { id: '1', number: '101', type: 'Standard', typeName: 'Standard Room', price: 1500, status: 'AVAILABLE', maxGuests: 2 },
  { id: '2', number: '102', type: 'Standard', typeName: 'Standard Room', price: 1500, status: 'AVAILABLE', maxGuests: 2 },
  { id: '3', number: '201', type: 'Deluxe', typeName: 'Deluxe Room', price: 2500, status: 'AVAILABLE', maxGuests: 3 },
  { id: '4', number: '301', type: 'Suite', typeName: 'Suite Room', price: 4000, status: 'AVAILABLE', maxGuests: 4 },
];

export default function NewBookingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPhotoCapture, setShowPhotoCapture] = useState(false);
  const idInputRef = useRef(null);

  const [form, setForm] = useState({
    // Step 1: Basic Details
    guestName: '',
    phone: '',
    email: '',
    // Step 2: Address
    addressLine1: '',
    state: 'Odisha',
    district: '',
    country: 'India',
    // Step 3: Guests
    totalGuests: 1,
    adults: 1,
    children: 0,
    // Step 4: Room
    roomId: null,
    selectedRoom: null,
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: '',
    // Step 5: Payment
    totalAmount: 0,
    discount: 0,
    finalAmount: 0,
    advancePaid: 0,
    remainingAmount: 0,
    paymentMethod: 'CASH',
    // Optional
    photo: null,
    photoPreview: null,
    idProof: null,
    idPreview: null,
    notes: '',
  });

  const updateForm = (key, value) => {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      
      // Auto-sync total guests when adults/children change
      if (key === 'adults' || key === 'children') {
        updated.totalGuests = (key === 'adults' ? value : prev.adults) + (key === 'children' ? value : prev.children);
      }
      
      // Auto-sync adults/children when total changes
      if (key === 'totalGuests') {
        const newTotal = value;
        if (newTotal < prev.adults) {
          updated.adults = Math.max(1, newTotal);
          updated.children = 0;
        }
      }
      
      // Auto-calculate payment amounts
      if (['totalAmount', 'discount', 'advancePaid'].includes(key)) {
        const total = key === 'totalAmount' ? value : prev.totalAmount;
        const disc = key === 'discount' ? value : prev.discount;
        const advance = key === 'advancePaid' ? value : prev.advancePaid;
        updated.finalAmount = Math.max(0, total - disc);
        updated.remainingAmount = Math.max(0, updated.finalAmount - advance);
      }
      
      // Auto-set total amount when room is selected
      if (key === 'selectedRoom' && value) {
        updated.totalAmount = value.price;
        updated.finalAmount = value.price - prev.discount;
        updated.remainingAmount = updated.finalAmount - prev.advancePaid;
      }
      
      return updated;
    });
  };

  // Get districts based on selected state
  const districtOptions = useMemo(() => {
    if (form.state === 'Odisha') {
      return ODISHA_DISTRICTS;
    }
    return ['Other'];
  }, [form.state]);

  // Payment status color
  const getPaymentStatus = () => {
    if (form.remainingAmount <= 0 && form.finalAmount > 0) return { label: 'Paid', color: 'bg-green-500' };
    if (form.advancePaid > 0) return { label: 'Partial', color: 'bg-yellow-500' };
    return { label: 'Pending', color: 'bg-red-500' };
  };

  const canProceed = () => {
    switch (step) {
      case 1: 
        return form.guestName.trim() && form.phone.length === 10;
      case 2: 
        return form.addressLine1.trim() && form.country && 
               (form.state !== 'Odisha' || form.district);
      case 3: 
        return form.adults >= 1 && form.totalGuests === (form.adults + form.children);
      case 4: 
        return form.roomId;
      case 5: 
        return form.finalAmount >= 0 && form.remainingAmount >= 0;
      default: 
        return false;
    }
  };

  // Open photo capture modal
  const handleOpenPhotoCapture = () => {
    setShowPhotoCapture(true);
  };

  // Handle photo captured from PhotoCapture component
  const handlePhotoCapture = (file, previewUrl) => {
    updateForm('photo', file);
    updateForm('photoPreview', previewUrl);
    setShowPhotoCapture(false);
    toast.success('Photo captured!');
  };

  const handleIdUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      updateForm('idProof', file);
      updateForm('idPreview', URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    // Final validations
    if (form.remainingAmount < 0) {
      toast.error('Remaining amount cannot be negative');
      return;
    }
    if (form.adults < 1) {
      toast.error('At least 1 adult is required');
      return;
    }

    setLoading(true);
    try {
      // TODO: Call bookingsAPI.create() with all form data
      const bookingData = {
        guest: {
          name: form.guestName,
          phone: form.phone,
          email: form.email || null,
          addressLine1: form.addressLine1,
          state: form.state,
          district: form.district,
          country: form.country,
        },
        booking: {
          roomId: form.roomId,
          checkInDate: form.checkIn,
          checkOutDate: form.checkOut || null,
          totalGuests: form.totalGuests,
          adults: form.adults,
          children: form.children,
          totalAmount: form.totalAmount,
          discount: form.discount,
          finalAmount: form.finalAmount,
          advancePaid: form.advancePaid,
          remainingAmount: form.remainingAmount,
          paymentMethod: form.advancePaid > 0 ? form.paymentMethod : null,
          notes: form.notes,
        },
      };
      console.log('Booking Data:', bookingData);
      
      await new Promise((r) => setTimeout(r, 1000));
      toast.success('Booking Created ✅');
      navigate('/bookings');
    } catch {
      toast.error('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)} className="p-2 -ml-2">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="page-title">New Booking</h1>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-0.5">
        {STEPS.map((s) => (
          <div key={s.id} className="flex-1 flex flex-col items-center gap-1">
            <div
              className={`w-full h-1.5 rounded-full transition-colors ${
                s.id <= step ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            />
            <span className={`text-[10px] font-medium ${s.id <= step ? 'text-primary-600' : 'text-gray-400'}`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* ========== STEP 1: BASIC DETAILS ========== */}
      {step === 1 && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700 flex items-center gap-2">
            <User className="w-5 h-5 text-primary-600" /> Basic Details
          </h2>
          
          <div>
            <label className="label">Guest Name *</label>
            <input
              className="input-field"
              placeholder="Enter full name"
              value={form.guestName}
              onChange={(e) => updateForm('guestName', e.target.value)}
              autoFocus
            />
          </div>
          
          <div>
            <label className="label">Mobile Number *</label>
            <input
              className="input-field"
              type="tel"
              inputMode="numeric"
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={(e) => updateForm('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
            {form.phone && form.phone.length !== 10 && (
              <p className="text-xs text-red-500 mt-1">Enter 10-digit number</p>
            )}
          </div>
          
          <div>
            <label className="label">Email (Optional)</label>
            <input
              className="input-field"
              type="email"
              placeholder="email@example.com"
              value={form.email}
              onChange={(e) => updateForm('email', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* ========== STEP 2: ADDRESS DETAILS ========== */}
      {step === 2 && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-600" /> Address Details
          </h2>
          
          <div>
            <label className="label">Address Line 1 *</label>
            <input
              className="input-field"
              placeholder="House/Flat No., Street, Area"
              value={form.addressLine1}
              onChange={(e) => updateForm('addressLine1', e.target.value)}
              autoFocus
            />
          </div>
          
          <div>
            <label className="label">Country</label>
            <select
              className="input-field"
              value={form.country}
              onChange={(e) => updateForm('country', e.target.value)}
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label">State</label>
            <select
              className="input-field"
              value={form.state}
              onChange={(e) => {
                updateForm('state', e.target.value);
                updateForm('district', ''); // Reset district when state changes
              }}
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="label">
              District {form.state === 'Odisha' ? '*' : ''}
            </label>
            {form.state === 'Odisha' ? (
              <select
                className="input-field"
                value={form.district}
                onChange={(e) => updateForm('district', e.target.value)}
              >
                <option value="">Select District</option>
                {districtOptions.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            ) : (
              <input
                className="input-field"
                placeholder="Enter district name"
                value={form.district}
                onChange={(e) => updateForm('district', e.target.value)}
              />
            )}
            {form.state === 'Odisha' && !form.district && (
              <p className="text-xs text-amber-600 mt-1">Please select a district</p>
            )}
          </div>
        </div>
      )}

      {/* ========== STEP 3: GUEST DETAILS ========== */}
      {step === 3 && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-700 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-600" /> Guest Details
          </h2>
          
          <div>
            <label className="label">Total Guests</label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => updateForm('totalGuests', Math.max(1, form.totalGuests - 1))}
                className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-xl font-bold active:bg-gray-200"
              >−</button>
              <span className="text-2xl font-bold w-12 text-center">{form.totalGuests}</span>
              <button
                onClick={() => updateForm('totalGuests', Math.min(10, form.totalGuests + 1))}
                className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-xl font-bold active:bg-gray-200"
              >+</button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Adults *</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateForm('adults', Math.max(1, form.adults - 1))}
                  className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-lg font-bold"
                >−</button>
                <span className="text-xl font-semibold w-8 text-center">{form.adults}</span>
                <button
                  onClick={() => updateForm('adults', Math.min(form.totalGuests, form.adults + 1))}
                  className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-lg font-bold"
                >+</button>
              </div>
            </div>
            
            <div>
              <label className="label">Children</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateForm('children', Math.max(0, form.children - 1))}
                  className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-lg font-bold"
                >−</button>
                <span className="text-xl font-semibold w-8 text-center">{form.children}</span>
                <button
                  onClick={() => updateForm('children', Math.min(form.totalGuests - form.adults, form.children + 1))}
                  className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-lg font-bold"
                >+</button>
              </div>
            </div>
          </div>
          
          {form.totalGuests !== (form.adults + form.children) && (
            <p className="text-xs text-red-500 bg-red-50 p-2 rounded-lg">
              ⚠️ Adults ({form.adults}) + Children ({form.children}) must equal Total Guests ({form.totalGuests})
            </p>
          )}
          
          <div className="bg-blue-50 p-3 rounded-xl text-sm text-blue-700">
            <strong>Summary:</strong> {form.adults} Adult{form.adults > 1 ? 's' : ''}{form.children > 0 ? `, ${form.children} Child${form.children > 1 ? 'ren' : ''}` : ''}
          </div>
        </div>
      )}

      {/* ========== STEP 4: ROOM SELECTION ========== */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="card space-y-3">
            <h2 className="font-semibold text-gray-700 flex items-center gap-2">
              <BedDouble className="w-5 h-5 text-primary-600" /> Select Room
            </h2>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Check-in Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={form.checkIn}
                  onChange={(e) => updateForm('checkIn', e.target.value)}
                />
              </div>
              <div>
                <label className="label">Check-out Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={form.checkOut}
                  onChange={(e) => updateForm('checkOut', e.target.value)}
                  min={form.checkIn}
                />
              </div>
            </div>
          </div>
          
          <h3 className="font-medium text-gray-600 text-sm">Available Rooms</h3>
          
          {mockRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => { 
                updateForm('roomId', room.id); 
                updateForm('selectedRoom', room);
              }}
              className={`card w-full text-left transition-all ${
                form.roomId === room.id
                  ? 'ring-2 ring-primary-600 bg-primary-50'
                  : 'active:scale-[0.98]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-lg">Room {room.number}</p>
                  <p className="text-sm text-gray-500">{room.typeName}</p>
                  <p className="text-xs text-gray-400">Max {room.maxGuests} guests</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-xl text-primary-600">₹{room.price.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-400">/night</p>
                </div>
              </div>
              {form.roomId === room.id && (
                <div className="mt-2 pt-2 border-t border-primary-200">
                  <span className="text-xs text-primary-600 font-medium">✓ Selected</span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* ========== STEP 5: PAYMENT & PRICING ========== */}
      {step === 5 && (
        <div className="space-y-4">
          <div className="card space-y-4">
            <h2 className="font-semibold text-gray-700 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary-600" /> Payment Details
            </h2>
            
            {/* Total Amount */}
            <div>
              <label className="label">Total Amount (₹)</label>
              <input
                type="number"
                inputMode="numeric"
                className="input-field text-lg font-semibold"
                value={form.totalAmount}
                onChange={(e) => updateForm('totalAmount', Math.max(0, Number(e.target.value)))}
              />
            </div>
            
            {/* Discount */}
            <div>
              <label className="label">Discount (₹)</label>
              <input
                type="number"
                inputMode="numeric"
                className="input-field"
                placeholder="0"
                value={form.discount || ''}
                onChange={(e) => updateForm('discount', Math.max(0, Number(e.target.value)))}
              />
            </div>
            
            {/* Final Amount - Read Only */}
            <div className="bg-gray-50 p-3 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Final Amount</span>
                <span className="text-xl font-bold">₹{form.finalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
          
          {/* Advance Payment */}
          <div className="card space-y-4">
            <h3 className="font-semibold text-gray-700">Advance Payment</h3>
            
            <div>
              <label className="label">Advance Paid (₹)</label>
              <input
                type="number"
                inputMode="numeric"
                className="input-field text-lg"
                placeholder="0"
                value={form.advancePaid || ''}
                onChange={(e) => updateForm('advancePaid', Math.max(0, Number(e.target.value)))}
              />
            </div>
            
            {form.advancePaid > 0 && (
              <div>
                <label className="label">Payment Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.slice(0, 3).map((method) => (
                    <button
                      key={method.value}
                      onClick={() => updateForm('paymentMethod', method.value)}
                      className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                        form.paymentMethod === method.value
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* Payment Summary */}
          <div className="card bg-gradient-to-br from-gray-50 to-gray-100">
            <h3 className="font-semibold text-gray-700 mb-3">Payment Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Total Amount</span>
                <span>₹{form.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              {form.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>- ₹{form.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold border-t pt-2">
                <span>Final Amount</span>
                <span>₹{form.finalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Advance Paid</span>
                <span>₹{form.advancePaid.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Remaining</span>
                <span className={form.remainingAmount > 0 ? 'text-red-600' : 'text-green-600'}>
                  ₹{form.remainingAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            
            {/* Status Badge */}
            <div className="mt-3 flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${getPaymentStatus().color}`}></span>
              <span className="text-sm font-medium">{getPaymentStatus().label}</span>
            </div>
          </div>
          
          {/* Optional: Photo & ID */}
          <div className="card space-y-3">
            <h3 className="font-semibold text-gray-700">Photo & ID (Optional)</h3>
            <p className="text-xs text-gray-500">Can be done during check-in</p>
            
            <div className="flex gap-3">
              {form.photoPreview ? (
                <div className="relative">
                  <img src={form.photoPreview} alt="Guest" className="w-16 h-16 rounded-xl object-cover" />
                  <button
                    onClick={() => { updateForm('photo', null); updateForm('photoPreview', null); }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs"
                  >×</button>
                </div>
              ) : (
                <button onClick={handleOpenPhotoCapture} className="btn-secondary text-sm py-2">
                  <Camera className="w-4 h-4" /> Photo
                </button>
              )}
              
              {form.idPreview ? (
                <div className="relative">
                  <img src={form.idPreview} alt="ID" className="w-16 h-16 rounded-xl object-cover" />
                  <button
                    onClick={() => { updateForm('idProof', null); updateForm('idPreview', null); }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs"
                  >×</button>
                </div>
              ) : (
                <>
                  <input
                    ref={idInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={handleIdUpload}
                  />
                  <button onClick={() => idInputRef.current?.click()} className="btn-secondary text-sm py-2">
                    <Upload className="w-4 h-4" /> ID Proof
                  </button>
                </>
              )}
            </div>
          </div>
          
          {/* Notes */}
          <div className="card">
            <label className="label">Notes (Optional)</label>
            <textarea
              className="input-field"
              rows={2}
              placeholder="Any special requests..."
              value={form.notes}
              onChange={(e) => updateForm('notes', e.target.value)}
            />
          </div>
          
          {/* Booking Summary */}
          <div className="card bg-primary-50 border border-primary-200">
            <h3 className="font-semibold text-primary-800 mb-3">📋 Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Guest</span>
                <span className="font-medium">{form.guestName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Mobile</span>
                <span className="font-medium">{form.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Address</span>
                <span className="font-medium text-right max-w-[60%]">
                  {form.addressLine1}, {form.district}, {form.state}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Room</span>
                <span className="font-medium">
                  {form.selectedRoom ? `${form.selectedRoom.number} (${form.selectedRoom.type})` : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Guests</span>
                <span className="font-medium">{form.adults} Adults, {form.children} Children</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Check-in</span>
                <span className="font-medium">{form.checkIn}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-primary-200">
                <span className="text-gray-600">To Pay</span>
                <span className="font-bold text-lg text-primary-700">
                  ₹{form.remainingAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex gap-3 pt-2 sticky bottom-0 bg-gray-50 pb-4 -mx-4 px-4">
        {step > 1 && (
          <button onClick={() => setStep(step - 1)} className="btn-secondary flex-1">
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
        )}
        {step < 5 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canProceed()}
            className="btn-primary flex-1"
          >
            Next <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <button 
            onClick={handleSubmit} 
            disabled={loading || !canProceed()} 
            className="btn-success flex-1"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Check className="w-5 h-5" /> Confirm Booking</>
            )}
          </button>
        )}
      </div>

      {/* Photo Capture Modal */}
      {showPhotoCapture && (
        <PhotoCapture
          title="Capture Guest Photo"
          onCapture={handlePhotoCapture}
          onClose={() => setShowPhotoCapture(false)}
        />
      )}
    </div>
  );
}
