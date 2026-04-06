import { useState } from 'react';
import { Plus, Receipt, IndianRupee } from 'lucide-react';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';

const categories = ['Electricity', 'Water', 'Staff Salary', 'Maintenance', 'Supplies', 'Food', 'Other'];

const mockExpenses = [
  { id: 1, category: 'Electricity', description: 'Monthly bill', amount: 12000, date: '2024-01-15' },
  { id: 2, category: 'Staff Salary', description: 'Housekeeping staff', amount: 8000, date: '2024-01-01' },
  { id: 3, category: 'Supplies', description: 'Toiletries & towels', amount: 3500, date: '2024-01-10' },
  { id: 4, category: 'Maintenance', description: 'AC repair Room 201', amount: 2500, date: '2024-01-12' },
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState(mockExpenses);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ category: 'Other', description: '', amount: '' });

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const handleAdd = () => {
    if (!form.amount) { toast.error('Enter amount'); return; }
    setExpenses((prev) => [
      { id: Date.now(), ...form, amount: Number(form.amount), date: new Date().toISOString().split('T')[0] },
      ...prev,
    ]);
    toast.success('Expense added ✅');
    setShowModal(false);
    setForm({ category: 'Other', description: '', amount: '' });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Expenses</h1>
        <button onClick={() => setShowModal(true)} className="bg-primary-600 text-white p-2.5 rounded-xl">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="card bg-red-50">
        <div className="flex items-center gap-2 mb-1">
          <IndianRupee className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700">Total Expenses</span>
        </div>
        <p className="text-2xl font-bold text-red-700">₹{total.toLocaleString('en-IN')}</p>
      </div>

      <div className="space-y-3">
        {expenses.map((expense) => (
          <div key={expense.id} className="card">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">{expense.category}</p>
                <p className="text-sm text-gray-500">{expense.description}</p>
                <p className="text-xs text-gray-400 mt-1">{expense.date}</p>
              </div>
              <p className="font-bold text-red-600">₹{expense.amount.toLocaleString('en-IN')}</p>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Expense">
        <div className="space-y-4">
          <div>
            <label className="label">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setForm({ ...form, category: cat })}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    form.category === cat ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is this expense for?" />
          </div>
          <div>
            <label className="label">Amount (₹)</label>
            <input className="input-field text-lg font-bold" type="number" inputMode="numeric" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0" />
          </div>
          <button onClick={handleAdd} className="btn-primary">
            <Plus className="w-5 h-5" /> Add Expense
          </button>
        </div>
      </Modal>
    </div>
  );
}
