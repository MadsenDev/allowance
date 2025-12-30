import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiArrowRight } from 'react-icons/fi';
import { addLedgerEntry } from '../lib/db';
import { t } from '../lib/i18n';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onError: (message: string) => void;
  fromBucket?: 'spend' | 'save' | 'give';
}

export default function TransferModal({
  isOpen,
  onClose,
  onSuccess,
  onError,
  fromBucket,
}: TransferModalProps) {
  const [amount, setAmount] = useState('');
  const [from, setFrom] = useState<'spend' | 'save' | 'give'>(fromBucket || 'spend');
  const [to, setTo] = useState<'spend' | 'save' | 'give'>('save');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (fromBucket) {
      setFrom(fromBucket);
      // Set default destination to a different bucket
      if (fromBucket === 'spend') {
        setTo('save');
      } else if (fromBucket === 'save') {
        setTo('spend');
      } else {
        setTo('save');
      }
    }
  }, [fromBucket, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const transferAmount = parseFloat(amount) || 0;

      if (transferAmount <= 0) {
        onError('Beløpet må være større enn 0');
        setIsSubmitting(false);
        return;
      }

      if (from === to) {
        onError('Du kan ikke overføre til samme bøtte');
        setIsSubmitting(false);
        return;
      }

      const timestamp = Date.now();

      // Create two entries: one to decrease source, one to increase destination
      // Decrease from source bucket
      await addLedgerEntry({
        timestamp,
        type: 'spend',
        amount: transferAmount,
        bucket: from,
        description: `${t('modal.action.transfer')}: ${t(`bucket.${from}`)} → ${t(`bucket.${to}`)}`,
      });

      // Increase destination bucket (using transfer type)
      await addLedgerEntry({
        timestamp,
        type: 'transfer',
        amount: transferAmount,
        bucket: to,
        description: `${t('modal.action.transfer')}: ${t(`bucket.${from}`)} → ${t(`bucket.${to}`)}`,
      });

      // Reset form
      setAmount('');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error transferring:', error);
      onError('Kunne ikke overføre');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const bucketOptions = [
    { value: 'spend', label: t('bucket.spend') },
    { value: 'save', label: t('bucket.save') },
    { value: 'give', label: t('bucket.give') },
  ];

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
              {t('modal.transfer.title')}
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
                {t('modal.transfer.amount')}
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

            <div className="grid grid-cols-3 gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-clay-700 mb-1">
                  {t('modal.transfer.from')}
                </label>
                <select
                  value={from}
                  onChange={(e) => {
                    const newFrom = e.target.value as 'spend' | 'save' | 'give';
                    setFrom(newFrom);
                    // Auto-switch destination if same
                    if (newFrom === to) {
                      const options = ['spend', 'save', 'give'].filter(b => b !== newFrom);
                      setTo(options[0] as 'spend' | 'save' | 'give');
                    }
                  }}
                  className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                >
                  {bucketOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center pb-2">
                <FiArrowRight className="text-clay-400" size={20} />
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium text-clay-700 mb-1">
                  {t('modal.transfer.to')}
                </label>
                <select
                  value={to}
                  onChange={(e) => {
                    const newTo = e.target.value as 'spend' | 'save' | 'give';
                    setTo(newTo);
                    // Auto-switch source if same
                    if (newTo === from) {
                      const options = ['spend', 'save', 'give'].filter(b => b !== newTo);
                      setFrom(options[0] as 'spend' | 'save' | 'give');
                    }
                  }}
                  className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                >
                  {bucketOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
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
                {isSubmitting ? 'Overfører...' : t('button.transfer')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

