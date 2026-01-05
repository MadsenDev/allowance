import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { addLedgerEntry, getSettings } from '../lib/db';
import { t, formatCurrency } from '../lib/i18n';

interface AddAllowanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onError: (message: string) => void;
}

export default function AddAllowanceModal({
  isOpen,
  onClose,
  onSuccess,
  onError,
}: AddAllowanceModalProps) {
  const [amount, setAmount] = useState('');
  const [spend, setSpend] = useState('');
  const [save, setSave] = useState('');
  const [give, setGive] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const totalAmount = parseFloat(amount) || 0;
      const spendAmount = parseFloat(spend) || 0;
      const saveAmount = parseFloat(save) || 0;
      const giveAmount = parseFloat(give) || 0;

      if (totalAmount <= 0) {
        onError('Beløpet må være større enn 0');
        setIsSubmitting(false);
        return;
      }

      const settings = await getSettings();
      const timestamp = Date.now();

      // Add allowance entries for each bucket
      if (spendAmount > 0) {
        await addLedgerEntry({
          timestamp,
          type: 'allowance',
          amount: spendAmount,
          bucket: 'spend',
          description: `${t('history.allowance')} → ${t('bucket.spend')}`,
        });
      }

      if (saveAmount > 0) {
        await addLedgerEntry({
          timestamp,
          type: 'allowance',
          amount: saveAmount,
          bucket: 'save',
          description: `${t('history.allowance')} → ${t('bucket.save')}`,
        });
      }

      if (giveAmount > 0) {
        await addLedgerEntry({
          timestamp,
          type: 'allowance',
          amount: giveAmount,
          bucket: 'give',
          description: `${t('history.allowance')} → ${t('bucket.give')}`,
        });
      }

      // Reset form
      setAmount('');
      setSpend('');
      setSave('');
      setGive('');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding allowance:', error);
      onError('Kunne ikke legge til lommepenger');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
    const total = parseFloat(value) || 0;
    // Auto-split equally if buckets are empty
    if (!spend && !save && !give) {
      const split = total / 3;
      setSpend(split.toFixed(0));
      setSave(split.toFixed(0));
      setGive(split.toFixed(0));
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
          className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border-4 border-sky-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-sky-600 to-save-600 bg-clip-text text-transparent">
              {t('modal.addAllowance.title')}
            </h2>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="rounded-full p-2 text-clay-500 hover:bg-sky-50 hover:text-sky-600 transition"
            >
              <FiX size={24} />
            </motion.button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-lg font-bold text-clay-800 mb-2">
                {t('modal.addAllowance.amount')}
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="w-full rounded-2xl border-2 border-sky-200 px-5 py-4 text-2xl font-bold text-clay-900 focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
                placeholder="0"
                min="0"
                step="1"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-lg font-bold text-clay-800 mb-3">
                {t('modal.addAllowance.split')}
              </label>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-bold text-spend-600 mb-2">
                    {t('bucket.spend')}
                  </label>
                  <input
                    type="number"
                    value={spend}
                    onChange={(e) => setSpend(e.target.value)}
                    className="w-full rounded-xl border-2 border-spend-200 bg-spend-50 px-4 py-3 text-lg font-semibold text-clay-900 focus:border-spend-400 focus:outline-none focus:ring-2 focus:ring-spend-200"
                    placeholder="0"
                    min="0"
                    step="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-save-600 mb-2">
                    {t('bucket.save')}
                  </label>
                  <input
                    type="number"
                    value={save}
                    onChange={(e) => setSave(e.target.value)}
                    className="w-full rounded-xl border-2 border-save-200 bg-save-50 px-4 py-3 text-lg font-semibold text-clay-900 focus:border-save-400 focus:outline-none focus:ring-2 focus:ring-save-200"
                    placeholder="0"
                    min="0"
                    step="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-give-600 mb-2">
                    {t('bucket.give')}
                  </label>
                  <input
                    type="number"
                    value={give}
                    onChange={(e) => setGive(e.target.value)}
                    className="w-full rounded-xl border-2 border-give-200 bg-give-50 px-4 py-3 text-lg font-semibold text-clay-900 focus:border-give-400 focus:outline-none focus:ring-2 focus:ring-give-200"
                    placeholder="0"
                    min="0"
                    step="1"
                  />
                </div>
              </div>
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
                className="flex-1 rounded-2xl bg-gradient-to-r from-sky-500 to-save-500 px-6 py-4 text-base font-bold text-white shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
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

