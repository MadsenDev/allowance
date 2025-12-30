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
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-clay-900">
              {goal ? t('modal.editGoal.title') : t('modal.setGoal.title')}
            </h2>
            <button
              onClick={onClose}
              className="rounded-full p-1 text-clay-500 hover:bg-clay-100 hover:text-clay-700"
            >
              <FiX size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-clay-700 mb-1">
                {t('modal.setGoal.target')}
              </label>
              <input
                type="number"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                placeholder="0"
                min="0"
                step="1"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-clay-700 mb-1">
                {t('modal.setGoal.description')}
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                placeholder="F.eks. Ny sykkel"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-clay-200 px-4 py-2 text-sm font-medium text-clay-700 transition hover:border-clay-300"
              >
                {t('button.cancel')}
              </button>
                <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 rounded-full bg-clay-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-clay-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Lagrer...' : t('button.save')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

