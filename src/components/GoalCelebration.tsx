import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle } from 'react-icons/fi';
import { t } from '../lib/i18n';

interface GoalCelebrationProps {
  isOpen: boolean;
  onClose: () => void;
  goalName: string;
}

export default function GoalCelebration({
  isOpen,
  onClose,
  goalName,
}: GoalCelebrationProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mb-4 flex justify-center"
          >
            <div className="w-20 h-20 rounded-full bg-save-100 flex items-center justify-center">
              <FiCheckCircle className="text-save-600" size={48} />
            </div>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-2xl font-bold text-clay-900 mb-2"
          >
            {t('celebration.goalReached')}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-clay-600 mb-6"
          >
            {goalName}
          </motion.p>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            onClick={onClose}
            className="w-full rounded-full bg-clay-600 px-6 py-3 text-white font-medium hover:bg-clay-700 transition"
          >
            {t('button.save')}
          </motion.button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

