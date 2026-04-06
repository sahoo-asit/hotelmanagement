import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, User, BedDouble, Camera, Upload, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, label: 'Your Info' },
  { id: 2, label: 'Room' },
  { id: 3, label: 'Photo & ID' },
  { id: 4, label: 'Confirm' },
];

const roomTypes = [
  { id: 1, type: 'Standard', price: 1500 },
  { id: 2, type: 'Deluxe', price: 2500 },
  { id: 3, type: 'Suite', price: 4000 },
];

export default function PublicBookingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const idInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    roomTypeId: null,
    selectedType: null,
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: '',
    photo: null,
    photoPreview: null,
    idProof: null,
    idPreview: null,
  });

  const update = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const canNext = () => {
    if (step === 1) return form.name && form.phone && form.phone.length >= 10;
    if (step === 2) return form.roomTypeId;
    return true;
  };

  const handleCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      stream.getTracks().forEach((t) => t.stop());
      const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.7));
      update('photo', new File([blob], 'photo.jpg', { type: 'image/jpeg' }));
      update('photoPreview', URL.createObjectURL(blob));
      toast.success('Photo captured!');
    } catch {
      toast.error('Camera not available');
    }
  };

  const handleIdUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      update('idProof', file);
      update('idPreview', URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1500));
      toast.success('Booking Done ✅');
      navigate('/');
    } catch {
      toast.error('Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-6 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))} className="p-2 -ml-2">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">Book a Room</h1>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-1 mb-6">
        {STEPS.map((s) => (
          <div key={s.id} className="flex-1 flex flex-col items-center gap-1">
            <div className={`w-full h-1.5 rounded-full ${s.id <= step ? 'bg-primary-600' : 'bg-gray-200'}`} />
            <span className={`text-[10px] font-medium ${s.id <= step ? 'text-primary-600' : 'text-gray-400'}`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Step 1: Guest Info */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="label">Full Name *</label>
            <input className="input-field" placeholder="Your name" value={form.name} onChange={(e) => update('name', e.target.value)} />
          </div>
          <div>
            <label className="label">Phone Number *</label>
            <input
              className="input-field"
              type="tel"
              inputMode="numeric"
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Check-in</label>
              <input type="date" className="input-field" value={form.checkIn} onChange={(e) => update('checkIn', e.target.value)} />
            </div>
            <div>
              <label className="label">Check-out</label>
              <input type="date" className="input-field" value={form.checkOut} onChange={(e) => update('checkOut', e.target.value)} min={form.checkIn} />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Select Room */}
      {step === 2 && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500">Select room type</p>
          {roomTypes.map((rt) => (
            <button
              key={rt.id}
              onClick={() => { update('roomTypeId', rt.id); update('selectedType', rt); }}
              className={`w-full p-4 rounded-2xl border text-left transition-all ${
                form.roomTypeId === rt.id ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-600' : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-lg">{rt.type}</span>
                <span className="font-bold text-lg">₹{rt.price.toLocaleString('en-IN')}<span className="text-xs text-gray-400">/night</span></span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step 3: Photo & ID */}
      {step === 3 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Optional: Upload photo and ID proof</p>
          <div>
            <label className="label">Your Photo</label>
            {form.photoPreview ? (
              <div>
                <img src={form.photoPreview} alt="Photo" className="w-24 h-24 rounded-xl object-cover" />
                <button onClick={() => { update('photo', null); update('photoPreview', null); }} className="text-sm text-red-600 mt-1">Remove</button>
              </div>
            ) : (
              <button onClick={handleCapture} className="btn-secondary"><Camera className="w-5 h-5" /> Take Photo</button>
            )}
          </div>
          <div>
            <label className="label">ID Proof (Aadhaar / PAN / etc.)</label>
            {form.idPreview ? (
              <div>
                <img src={form.idPreview} alt="ID" className="w-full max-w-xs rounded-xl" />
                <button onClick={() => { update('idProof', null); update('idPreview', null); }} className="text-sm text-red-600 mt-1">Remove</button>
              </div>
            ) : (
              <>
                <input ref={idInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleIdUpload} />
                <button onClick={() => idInputRef.current?.click()} className="btn-secondary"><Upload className="w-5 h-5" /> Upload / Click ID</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Step 4: Confirm */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500">Name</span><span className="font-medium">{form.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500">Phone</span><span className="font-medium">{form.phone}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500">Room</span><span className="font-medium">{form.selectedType?.type || '-'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500">Check-in</span><span className="font-medium">{form.checkIn}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500">Check-out</span><span className="font-medium">{form.checkOut || 'Open'}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-500">Rate</span>
              <span className="font-bold text-lg text-primary-600">₹{form.selectedType?.price?.toLocaleString('en-IN')}/night</span>
            </div>
          </div>
        </div>
      )}

      {/* Nav Buttons */}
      <div className="flex gap-3 mt-6">
        {step > 1 && (
          <button onClick={() => setStep(step - 1)} className="btn-secondary flex-1">
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
        )}
        {step < 4 ? (
          <button onClick={() => setStep(step + 1)} disabled={!canNext()} className="btn-primary flex-1">
            Next <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={loading} className="btn-success flex-1">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="w-5 h-5" /> Confirm Booking</>}
          </button>
        )}
      </div>
    </div>
  );
}
