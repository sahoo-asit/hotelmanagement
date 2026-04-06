import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { usersAPI } from '../lib/api';
import toast from 'react-hot-toast';

const roleColors = {
  ADMIN: 'bg-red-100 text-red-700',
  OWNER: 'bg-amber-100 text-amber-700',
  MANAGER: 'bg-emerald-100 text-emerald-700',
};

const initialForm = {
  name: '',
  username: '',
  phone: '',
  role: 'MANAGER',
  password: '',
  active: true,
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const { data } = await usersAPI.getAll();
      setUsers(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openAdd = () => {
    setEditUser(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditUser(user);
    setForm({
      name: user.name,
      username: user.username || '',
      phone: user.phone,
      role: user.role,
      password: '',
      active: user.active,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.username.trim() || !form.phone.trim()) {
      toast.error('Fill name, username, and phone');
      return;
    }
    if (!editUser && !form.password.trim()) {
      toast.error('Set a password');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        name: form.name.trim(),
        username: form.username.trim(),
        phone: form.phone.trim(),
        role: form.role,
        active: form.active,
        ...(form.password.trim() ? { password: form.password } : {}),
      };

      if (editUser) {
        await usersAPI.update(editUser.id, payload);
        toast.success('User updated');
      } else {
        await usersAPI.create(payload);
        toast.success('User created');
      }

      setShowModal(false);
      setForm(initialForm);
      setEditUser(null);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save user');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await usersAPI.delete(deleteId);
      toast.success('User deactivated');
      setDeleteId(null);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Staff Users</h1>
          <p className="text-sm text-gray-500">Admin can create and update usernames and passwords.</p>
        </div>
        <button onClick={openAdd} className="bg-primary-600 text-white p-2.5 rounded-xl">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="card text-sm text-gray-500">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="card text-sm text-gray-500">No users found.</div>
        ) : (
          users.map((user) => (
            <div key={user.id} className={`card ${!user.active ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm text-gray-500">Username: {user.username}</p>
                  <p className="text-sm text-gray-500">Mobile: {user.phone}</p>
                </div>
                <span className={`status-badge ${roleColors[user.role]}`}>{user.role}</span>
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
          ))
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editUser ? 'Edit User' : 'Create User'}>
        <div className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
          </div>
          <div>
            <label className="label">Username</label>
            <input className="input-field" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="e.g. manager1 or satkar.owner" />
          </div>
          <div>
            <label className="label">Mobile Number</label>
            <input className="input-field" type="tel" inputMode="numeric" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit number" />
          </div>
          <div>
            <label className="label">Role</label>
            <div className="grid grid-cols-3 gap-2">
              {['ADMIN', 'OWNER', 'MANAGER'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm({ ...form, role: r })}
                  className={`py-2.5 rounded-xl border text-sm font-medium transition-colors ${form.role === r ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200'}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">{editUser ? 'New Password (Optional)' : 'Password'}</label>
            <input className="input-field" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={editUser ? 'Leave blank to keep current password' : 'Set password'} />
          </div>
          {editUser && (
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
              Active user
            </label>
          )}
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : editUser ? 'Update User' : 'Create User'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Deactivate User"
        message="Are you sure you want to deactivate this user?"
        confirmText="Deactivate"
        danger
      />
    </div>
  );
}
