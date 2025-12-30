import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { addLedgerEntry, deleteSavingsGoal, type SavingsGoal } from '../lib/db';
import { t, formatCurrency } from '../lib/i18n';

interface AddSpendingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onError: (message: string) => void;
  initialBucket?: 'spend' | 'save' | 'give';
  goals?: SavingsGoal[];
}

export default function AddSpendingModal({
  isOpen,
  onClose,
  onSuccess,
  onError,
  initialBucket,
  goals = [],
  currency = 'NOK',
  locale = 'nb-NO',
}: AddSpendingModalProps) {
  const [amount, setAmount] = useState('');
  const [bucket, setBucket] = useState<'spend' | 'save' | 'give'>(initialBucket || 'spend');
  const [description, setDescription] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedGoal = goals.find(g => g.id === selectedGoalId);

  useEffect(() => {
    if (isOpen) {
      setBucket(initialBucket || 'spend');
      setSelectedGoalId('');
      setAmount('');
      setDescription('');
    }
  }, [isOpen, initialBucket]);

  useEffect(() => {
    if (selectedGoal) {
      setAmount(selectedGoal.targetAmount.toString());
      setDescription(selectedGoal.description);
    } else if (bucket === 'save') {
      // Clear if no goal selected
      setAmount('');
      setDescription('');
    }
  }, [selectedGoal, bucket]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const spendAmount = parseFloat(amount) || 0;

      if (spendAmount <= 0) {
        onError('Beløpet må være større enn 0');
        setIsSubmitting(false);
        return;
      }

      await addLedgerEntry({
        timestamp: Date.now(),
        type: 'spend',
        amount: spendAmount,
        bucket,
        description: description || t('history.spending'),
      });

      // If using a goal, delete it after spending
      if (selectedGoal) {
        await deleteSavingsGoal(selectedGoal.id);
      }

      // Reset form
      setAmount('');
      setDescription('');
      setBucket('spend');
      setSelectedGoalId('');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding spending:', error);
      onError('Kunne ikke registrere utgift');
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
              {t('modal.addSpending.title')}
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
                {t('modal.addSpending.amount')}
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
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
                {t('modal.addSpending.bucket')}
              </label>
              <select
                value={bucket}
                onChange={(e) => {
                  const newBucket = e.target.value as 'spend' | 'save' | 'give';
                  setBucket(newBucket);
                  // Reset goal selection if switching away from save
                  if (newBucket !== 'save') {
                    setSelectedGoalId('');
                    setAmount('');
                    setDescription('');
                  }
                }}
                className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
              >
                <option value="spend">{t('bucket.spend')}</option>
                <option value="save">{t('bucket.save')}</option>
                <option value="give">{t('bucket.give')}</option>
              </select>
            </div>

            {bucket === 'save' && goals.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-clay-700 mb-1">
                  {t('modal.addSpending.goal')} ({t('modal.addSpending.useGoal')})
                </label>
                <select
                  value={selectedGoalId}
                  onChange={(e) => {
                    setSelectedGoalId(e.target.value);
                  }}
                  className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                >
                  <option value="">— {t('button.cancel')} —</option>
                  {goals.map((goal) => (
                    <option key={goal.id} value={goal.id}>
                      {goal.description} - {formatCurrency(goal.targetAmount, currency, locale)}
                    </option>
                  ))}
                </select>
                {selectedGoal && (
                  <div className="mt-2 p-3 bg-clay-50 rounded-lg border border-clay-200">
                    <p className="text-xs font-medium text-clay-600 mb-1">
                      {t('modal.addSpending.goal')}
                    </p>
                    <p className="text-sm text-clay-900">{selectedGoal.description}</p>
                    <p className="text-xs text-clay-600 mt-1">
                      {formatCurrency(selectedGoal.targetAmount, currency, locale)}
                    </p>
                    <p className="text-xs text-clay-500 mt-2 italic">
                      {t('modal.addSpending.goalWillBeDeleted')}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-clay-700 mb-1">
                {t('modal.addSpending.description')}
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                placeholder="F.eks. Bokhandel"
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

