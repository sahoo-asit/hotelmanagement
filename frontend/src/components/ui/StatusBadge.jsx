import { clsx } from 'clsx';

const statusStyles = {
  ENQUIRY: 'bg-gray-100 text-gray-700',
  BOOKED: 'bg-blue-100 text-blue-700',
  CHECKED_IN: 'bg-emerald-100 text-emerald-700',
  CHECKED_OUT: 'bg-purple-100 text-purple-700',
  CANCELLED: 'bg-red-100 text-red-700',
  AVAILABLE: 'bg-emerald-100 text-emerald-700',
  OCCUPIED: 'bg-red-100 text-red-700',
  MAINTENANCE: 'bg-yellow-100 text-yellow-700',
  PAID: 'bg-emerald-100 text-emerald-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  PARTIAL: 'bg-orange-100 text-orange-700',
};

const statusLabels = {
  ENQUIRY: 'Enquiry',
  BOOKED: 'Booked',
  CHECKED_IN: 'Checked In',
  CHECKED_OUT: 'Checked Out',
  CANCELLED: 'Cancelled',
  AVAILABLE: 'Available',
  OCCUPIED: 'Occupied',
  MAINTENANCE: 'Maintenance',
  PAID: 'Paid',
  PENDING: 'Pending',
  PARTIAL: 'Partial',
};

export default function StatusBadge({ status }) {
  return (
    <span className={clsx('status-badge', statusStyles[status] || 'bg-gray-100 text-gray-600')}>
      {statusLabels[status] || status}
    </span>
  );
}
