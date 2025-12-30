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
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-clay-900">
              {t('modal.addAllowance.title')}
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
                {t('modal.addAllowance.amount')}
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                placeholder="0"
                min="0"
                step="1"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-clay-700 mb-2">
                {t('modal.addAllowance.split')}
              </label>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-clay-600 mb-1">
                    {t('bucket.spend')}
                  </label>
                  <input
                    type="number"
                    value={spend}
                    onChange={(e) => setSpend(e.target.value)}
                    className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                    placeholder="0"
                    min="0"
                    step="1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-clay-600 mb-1">
                    {t('bucket.save')}
                  </label>
                  <input
                    type="number"
                    value={save}
                    onChange={(e) => setSave(e.target.value)}
                    className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                    placeholder="0"
                    min="0"
                    step="1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-clay-600 mb-1">
                    {t('bucket.give')}
                  </label>
                  <input
                    type="number"
                    value={give}
                    onChange={(e) => setGive(e.target.value)}
                    className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                    placeholder="0"
                    min="0"
                    step="1"
                  />
                </div>
              </div>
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

