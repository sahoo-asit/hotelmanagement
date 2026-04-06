import Modal from './Modal';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', danger = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="text-gray-600 mb-6">{message}</p>
      <div className="flex gap-3">
        <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
        <button
          onClick={() => { onConfirm(); onClose(); }}
          className={`flex-1 font-semibold py-3 px-6 rounded-xl text-white transition-colors ${danger ? 'bg-red-600 active:bg-red-700' : 'bg-primary-600 active:bg-primary-700'}`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
