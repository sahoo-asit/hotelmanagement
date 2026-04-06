import { useState } from 'react';
import { Plus, Users, Edit2, Trash2 } from 'lucide-react';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import toast from 'react-hot-toast';

const mockUsers = [
  { id: 1, name: 'Admin User', phone: '9000000001', role: 'ADMIN', active: true },
  { id: 2, name: 'Hotel Owner', phone: '9000000002', role: 'OWNER', active: true },
  { id: 3, name: 'Ramesh Manager', phone: '9000000003', role: 'MANAGER', active: true },
  { id: 4, name: 'Suresh Manager', phone: '9000000004', role: 'MANAGER', active: false },
];

const roleColors = {
  ADMIN: 'bg-red-100 text-red-700',
  OWNER: 'bg-amber-100 text-amber-700',
  MANAGER: 'bg-emerald-100 text-emerald-700',
};

export default function UsersPage() {
  const [users, setUsers] = useState(mockUsers);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', role: 'MANAGER', password: '' });

  const openAdd = () => {
    setEditUser(null);
    setForm({ name: '', phone: '', role: 'MANAGER', password: '' });
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditUser(user);
    setForm({ name: user.name, phone: user.phone, role: user.role, password: '' });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.name || !form.phone) { toast.error('Fill all fields'); return; }
    if (!editUser && !form.password) { toast.error('Set a password'); return; }
    if (editUser) {
      setUsers((prev) => prev.map((u) => u.id === editUser.id ? { ...u, name: form.name, phone: form.phone, role: form.role } : u));
      toast.success('User updated ✅');
    } else {
      setUsers((prev) => [...prev, { id: Date.now(), name: form.name, phone: form.phone, role: form.role, active: true }]);
      toast.success('User created ✅');
    }
    setShowModal(false);
  };

  const handleDelete = () => {
    setUsers((prev) => prev.filter((u) => u.id !== deleteId));
    toast.success('User removed');
    setDeleteId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Users</h1>
        <button onClick={openAdd} className="bg-primary-600 text-white p-2.5 rounded-xl">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        {users.map((user) => (
          <div key={user.id} className={`card ${!user.active ? 'opacity-50' : ''}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-gray-500">{user.phone}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`status-badge ${roleColors[user.role]}`}>{user.role}</span>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => openEdit(user)} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm font-medium flex items-center justify-center gap-1 active:bg-gray-50">
                <Edit2 className="w-4 h-4" /> Edit
              </button>
              <button onClick={() => setDeleteId(user.id)} className="py-2 px-4 rounded-xl border border-red-200 text-red-600 text-sm font-medium flex items-center justify-center gap-1 active:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editUser ? 'Edit User' : 'Create User'}>
        <div className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
          </div>
          <div>
            <label className="label">Phone Number</label>
            <input className="input-field" type="tel" inputMode="numeric" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit number" />
          </div>
          <div>
            <label className="label">Role</label>
            <div className="grid grid-cols-3 gap-2">
              {['ADMIN', 'OWNER', 'MANAGER'].map((r) => (
                <button
                  key={r}
                  onClick={() => setForm({ ...form, role: r })}
                  className={`py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                    form.role === r ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          {!editUser && (
            <div>
              <label className="label">Password</label>
              <input className="input-field" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Set password" />
            </div>
          )}
          <button onClick={handleSave} className="btn-primary">
            {editUser ? 'Update User' : 'Create User'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message="Are you sure you want to delete this user?"
        confirmText="Delete"
        danger
      />
    </div>
  );
}
