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
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, type: "spring" }}
          className={`w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border-4 ${
            variant === 'success' ? 'border-save-300' :
            variant === 'error' ? 'border-red-300' :
            'border-sky-300'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl ${
                variant === 'success' ? 'bg-save-100' :
                variant === 'error' ? 'bg-red-100' :
                'bg-sky-100'
              }`}>
                {variant === 'success' ? <FiCheckCircle className="text-save-600" size={32} /> :
                 variant === 'error' ? <FiAlertCircle className="text-red-600" size={32} /> :
                 <FiInfo className="text-sky-600" size={32} />}
              </div>
              <h2 className={`text-3xl font-bold ${
                variant === 'success' ? 'text-save-600' :
                variant === 'error' ? 'text-red-600' :
                'text-sky-600'
              }`}>
                {title}
              </h2>
            </div>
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

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className={`w-full rounded-2xl px-6 py-4 text-base font-bold text-white shadow-lg hover:shadow-xl transition ${
              variant === 'success' ? 'bg-gradient-to-r from-save-500 to-save-600' :
              variant === 'error' ? 'bg-gradient-to-r from-red-500 to-red-600' :
              'bg-gradient-to-r from-sky-500 to-sky-600'
            }`}
          >
            {t('button.save')}
          </motion.button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

