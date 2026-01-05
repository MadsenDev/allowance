import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { addSavingsGoal, updateSavingsGoal, type SavingsGoal } from '../lib/db';
import { t } from '../lib/i18n';

interface SavingsGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onError: (message: string) => void;
  goal?: SavingsGoal | null;
}

export default function SavingsGoalModal({
  isOpen,
  onClose,
  onSuccess,
  onError,
  goal,
}: SavingsGoalModalProps) {
  const [targetAmount, setTargetAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (goal) {
      setTargetAmount(goal.targetAmount.toString());
      setDescription(goal.description);
    } else {
      setTargetAmount('');
      setDescription('');
    }
  }, [goal, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const amount = parseFloat(targetAmount) || 0;

      if (amount <= 0) {
        onError('Målbeløpet må være større enn 0');
        setIsSubmitting(false);
        return;
      }

      if (goal) {
        // Update existing goal
        await updateSavingsGoal({
          ...goal,
          targetAmount: amount,
          description: description || t('bucket.save'),
        });
      } else {
        // Create new goal
        await addSavingsGoal({
          bucket: 'save',
          targetAmount: amount,
          description: description || t('bucket.save'),
        });
      }

      // Reset form
      setTargetAmount('');
      setDescription('');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving goal:', error);
      onError('Kunne ikke lagre sparemål');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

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
          className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border-4 border-save-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-save-600 to-save-700 bg-clip-text text-transparent">
              {goal ? t('modal.editGoal.title') : t('modal.setGoal.title')}
            </h2>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="rounded-full p-2 text-clay-500 hover:bg-save-50 hover:text-save-600 transition"
            >
              <FiX size={24} />
            </motion.button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-lg font-bold text-clay-800 mb-2">
                {t('modal.setGoal.target')}
              </label>
              <input
                type="number"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full rounded-2xl border-2 border-save-200 px-5 py-4 text-2xl font-bold text-clay-900 focus:border-save-400 focus:outline-none focus:ring-4 focus:ring-save-100"
                placeholder="0"
                min="0"
                step="1"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-lg font-bold text-clay-800 mb-2">
                {t('modal.setGoal.description')}
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border-2 border-save-200 bg-save-50 px-4 py-3 text-lg font-semibold text-clay-900 focus:border-save-400 focus:outline-none focus:ring-2 focus:ring-save-200"
                placeholder="F.eks. Ny sykkel"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="flex-1 rounded-2xl border-2 border-clay-300 px-6 py-4 text-base font-bold text-clay-700 transition hover:border-clay-400 hover:bg-clay-50"
              >
                {t('button.cancel')}
              </motion.button>
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: isSubmitting ? 1 : 1.05 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.95 }}
                className="flex-1 rounded-2xl bg-gradient-to-r from-save-500 to-save-600 px-6 py-4 text-base font-bold text-white shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Lagrer...' : t('button.save')}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

