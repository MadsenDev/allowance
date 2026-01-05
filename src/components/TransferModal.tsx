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
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, type: "spring" }}
          className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl border-4 border-sky-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-sky-600 to-spend-600 bg-clip-text text-transparent">
              {t('modal.transfer.title')}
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
                {t('modal.transfer.amount')}
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-2xl border-2 border-sky-200 px-5 py-4 text-2xl font-bold text-clay-900 focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
                placeholder="0"
                min="0"
                step="1"
                required
                autoFocus
              />
            </div>

            <div className="grid grid-cols-3 gap-4 items-end">
              <div className="flex-1">
                <label className="block text-base font-bold text-clay-800 mb-2">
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
                  className="w-full rounded-xl border-2 border-clay-200 px-4 py-3 text-base font-semibold text-clay-900 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
                >
                  {bucketOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center pb-2">
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <FiArrowRight className="text-sky-500" size={28} />
                </motion.div>
              </div>

              <div className="flex-1">
                <label className="block text-base font-bold text-clay-800 mb-2">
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
                  className="w-full rounded-xl border-2 border-clay-200 px-4 py-3 text-base font-semibold text-clay-900 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
                >
                  {bucketOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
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
                className="flex-1 rounded-2xl bg-gradient-to-r from-sky-500 to-spend-500 px-6 py-4 text-base font-bold text-white shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Overfører...' : t('button.transfer')}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

