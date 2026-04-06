import { useState } from 'react';
import { BedDouble, Plus, Edit2 } from 'lucide-react';
import StatusBadge from '../components/ui/StatusBadge';
import Modal from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const mockRooms = [
  { id: 1, number: '101', type: 'Standard', floor: 1, price: 1500, status: 'AVAILABLE' },
  { id: 2, number: '102', type: 'Standard', floor: 1, price: 1500, status: 'OCCUPIED' },
  { id: 3, number: '201', type: 'Deluxe', floor: 2, price: 2500, status: 'AVAILABLE' },
  { id: 4, number: '202', type: 'Deluxe', floor: 2, price: 2500, status: 'OCCUPIED' },
  { id: 5, number: '301', type: 'Suite', floor: 3, price: 4000, status: 'AVAILABLE' },
  { id: 6, number: '302', type: 'Suite', floor: 3, price: 4000, status: 'MAINTENANCE' },
];

export default function RoomsPage() {
  const { isAdmin } = useAuth();
  const [rooms, setRooms] = useState(mockRooms);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editRoom, setEditRoom] = useState(null);
  const [form, setForm] = useState({ number: '', type: 'Standard', floor: '1', price: '' });

  const filtered = rooms.filter((r) => filter === 'all' || r.status === filter);

  const statusCounts = {
    all: rooms.length,
    AVAILABLE: rooms.filter((r) => r.status === 'AVAILABLE').length,
    OCCUPIED: rooms.filter((r) => r.status === 'OCCUPIED').length,
    MAINTENANCE: rooms.filter((r) => r.status === 'MAINTENANCE').length,
  };

  const openAdd = () => {
    setEditRoom(null);
    setForm({ number: '', type: 'Standard', floor: '1', price: '' });
    setShowModal(true);
  };

  const openEdit = (room) => {
    setEditRoom(room);
    setForm({ number: room.number, type: room.type, floor: String(room.floor), price: String(room.price) });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.number || !form.price) { toast.error('Fill all fields'); return; }
    if (editRoom) {
      setRooms((prev) => prev.map((r) => r.id === editRoom.id ? { ...r, ...form, floor: Number(form.floor), price: Number(form.price) } : r));
      toast.success('Room updated ✅');
    } else {
      setRooms((prev) => [...prev, { id: Date.now(), ...form, floor: Number(form.floor), price: Number(form.price), status: 'AVAILABLE' }]);
      toast.success('Room added ✅');
    }
    setShowModal(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Rooms</h1>
        {isAdmin && (
          <button onClick={openAdd} className="bg-primary-600 text-white p-2.5 rounded-xl">
            <Plus className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { key: 'all', label: 'All', color: 'bg-gray-100 text-gray-700' },
          { key: 'AVAILABLE', label: 'Free', color: 'bg-emerald-100 text-emerald-700' },
          { key: 'OCCUPIED', label: 'Busy', color: 'bg-red-100 text-red-700' },
          { key: 'MAINTENANCE', label: 'Maint.', color: 'bg-yellow-100 text-yellow-700' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-xl p-2 text-center transition-all ${
              filter === f.key ? 'ring-2 ring-primary-500' : ''
            } ${f.color}`}
          >
            <p className="text-xl font-bold">{statusCounts[f.key]}</p>
            <p className="text-[10px] font-medium">{f.label}</p>
          </button>
        ))}
      </div>

      {/* Room Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {filtered.map((room) => (
          <div key={room.id} className="card relative">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-bold text-lg">{room.number}</p>
                <p className="text-xs text-gray-500">{room.type} • Floor {room.floor}</p>
              </div>
              {isAdmin && (
                <button onClick={() => openEdit(room)} className="p-1 text-gray-400">
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <StatusBadge status={room.status} />
            <p className="text-sm font-semibold mt-2">₹{room.price.toLocaleString('en-IN')}/night</p>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editRoom ? 'Edit Room' : 'Add Room'}>
        <div className="space-y-4">
          <div>
            <label className="label">Room Number</label>
            <input className="input-field" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="e.g. 101" />
          </div>
          <div>
            <label className="label">Room Type</label>
            <div className="grid grid-cols-3 gap-2">
              {['Standard', 'Deluxe', 'Suite'].map((t) => (
                <button
                  key={t}
                  onClick={() => setForm({ ...form, type: t })}
                  className={`py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                    form.type === t ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Floor</label>
              <input className="input-field" type="number" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} />
            </div>
            <div>
              <label className="label">Price (₹/night)</label>
              <input className="input-field" type="number" inputMode="numeric" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="1500" />
            </div>
          </div>
          <button onClick={handleSave} className="btn-primary">
            {editRoom ? 'Update Room' : 'Add Room'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
