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
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, type: "spring" }}
          className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border-4 border-spend-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-spend-600 to-give-600 bg-clip-text text-transparent">
              {t('modal.addSpending.title')}
            </h2>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="rounded-full p-2 text-clay-500 hover:bg-spend-50 hover:text-spend-600 transition"
            >
              <FiX size={24} />
            </motion.button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-lg font-bold text-clay-800 mb-2">
                {t('modal.addSpending.amount')}
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-2xl border-2 border-spend-200 px-5 py-4 text-2xl font-bold text-clay-900 focus:border-spend-400 focus:outline-none focus:ring-4 focus:ring-spend-100"
                placeholder="0"
                min="0"
                step="1"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-lg font-bold text-clay-800 mb-2">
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
                className="w-full rounded-xl border-2 border-clay-200 px-4 py-3 text-lg font-semibold text-clay-900 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
              >
                <option value="spend">{t('bucket.spend')}</option>
                <option value="save">{t('bucket.save')}</option>
                <option value="give">{t('bucket.give')}</option>
              </select>
            </div>

            {bucket === 'save' && goals.length > 0 && (
              <div>
                <label className="block text-lg font-bold text-clay-800 mb-2">
                  {t('modal.addSpending.goal')}
                </label>
                <select
                  value={selectedGoalId}
                  onChange={(e) => {
                    setSelectedGoalId(e.target.value);
                  }}
                  className="w-full rounded-xl border-2 border-save-200 bg-save-50 px-4 py-3 text-lg font-semibold text-clay-900 focus:border-save-400 focus:outline-none focus:ring-2 focus:ring-save-200"
                >
                  <option value="">— {t('button.cancel')} —</option>
                  {goals.map((goal) => (
                    <option key={goal.id} value={goal.id}>
                      {goal.description} - {formatCurrency(goal.targetAmount, currency, locale)}
                    </option>
                  ))}
                </select>
                {selectedGoal && (
                  <div className="mt-3 p-4 bg-save-50 rounded-2xl border-2 border-save-200">
                    <p className="text-sm font-bold text-save-700 mb-2">
                      {t('modal.addSpending.goal')}
                    </p>
                    <p className="text-base font-semibold text-clay-900">{selectedGoal.description}</p>
                    <p className="text-sm font-bold text-save-600 mt-2">
                      {formatCurrency(selectedGoal.targetAmount, currency, locale)}
                    </p>
                    <p className="text-xs text-clay-600 mt-3 italic">
                      {t('modal.addSpending.goalWillBeDeleted')}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-lg font-bold text-clay-800 mb-2">
                {t('modal.addSpending.description')}
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border-2 border-clay-200 px-4 py-3 text-lg font-semibold text-clay-900 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
                placeholder="F.eks. Bokhandel"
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
                className="flex-1 rounded-2xl bg-gradient-to-r from-spend-500 to-give-500 px-6 py-4 text-base font-bold text-white shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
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

