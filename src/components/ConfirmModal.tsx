import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { t } from '../lib/i18n';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'danger' | 'default';
}

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  confirmVariant = 'default',
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-clay-900">{title}</h2>
            <button
              onClick={onClose}
              className="rounded-full p-1 text-clay-500 hover:bg-clay-100 hover:text-clay-700"
            >
              <FiX size={20} />
            </button>
          </div>

          <p className="text-clay-700 mb-6">{message}</p>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 rounded-full border border-clay-200 px-4 py-2 text-sm font-medium text-clay-700 transition hover:border-clay-300"
            >
              {cancelText || t('button.cancel')}
            </button>
            <button
              onClick={handleConfirm}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-medium text-white transition ${
                confirmVariant === 'danger'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-clay-600 hover:bg-clay-700'
              }`}
            >
              {confirmText || t('button.save')}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

