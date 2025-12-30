import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi';
import { t } from '../lib/i18n';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  variant?: 'success' | 'error' | 'info';
}

export default function AlertModal({
  isOpen,
  onClose,
  title,
  message,
  variant = 'info',
}: AlertModalProps) {
  if (!isOpen) return null;

  const iconMap = {
    success: <FiCheckCircle className="text-green-600" size={24} />,
    error: <FiAlertCircle className="text-red-600" size={24} />,
    info: <FiInfo className="text-clay-600" size={24} />,
  };

  const icon = iconMap[variant];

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
            <div className="flex items-center gap-3">
              {icon}
              <h2 className="text-xl font-semibold text-clay-900">{title}</h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-1 text-clay-500 hover:bg-clay-100 hover:text-clay-700"
            >
              <FiX size={20} />
            </button>
          </div>

          <p className="text-clay-700 mb-6">{message}</p>

          <button
            onClick={onClose}
            className="w-full rounded-full bg-clay-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-clay-700"
          >
            {t('button.save')}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

