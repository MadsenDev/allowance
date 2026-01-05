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
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, type: "spring" }}
          className={`w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border-4 ${
            confirmVariant === 'danger' ? 'border-red-300' : 'border-sky-200'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-3xl font-bold ${
              confirmVariant === 'danger' ? 'text-red-600' : 'text-clay-800'
            }`}>
              {title}
            </h2>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="rounded-full p-2 text-clay-500 hover:bg-clay-100 hover:text-clay-700 transition"
            >
              <FiX size={24} />
            </motion.button>
          </div>

          <p className="text-lg text-clay-700 mb-8 font-medium">{message}</p>

          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="flex-1 rounded-2xl border-2 border-clay-300 px-6 py-4 text-base font-bold text-clay-700 transition hover:border-clay-400 hover:bg-clay-50"
            >
              {cancelText || t('button.cancel')}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleConfirm}
              className={`flex-1 rounded-2xl px-6 py-4 text-base font-bold text-white shadow-lg hover:shadow-xl transition ${
                confirmVariant === 'danger'
                  ? 'bg-gradient-to-r from-red-500 to-red-600'
                  : 'bg-gradient-to-r from-sky-500 to-save-500'
              }`}
            >
              {confirmText || t('button.save')}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

