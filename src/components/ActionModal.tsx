import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiShoppingBag, FiArrowRight, FiPlus } from 'react-icons/fi';
import { t } from '../lib/i18n';
import AddAllowanceModal from './AddAllowanceModal';
import AddSpendingModal from './AddSpendingModal';
import TransferModal from './TransferModal';

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onError: (message: string) => void;
  initialTab?: 'expense' | 'transfer' | 'allowance';
  initialBucket?: 'spend' | 'save' | 'give';
  goal?: any;
}

export default function ActionModal({
  isOpen,
  onClose,
  onSuccess,
  onError,
  initialTab = 'expense',
  initialBucket,
  goal,
}: ActionModalProps) {
  const [activeTab, setActiveTab] = useState<'expense' | 'transfer' | 'allowance'>(initialTab);
  const [showAllowance, setShowAllowance] = useState(false);
  const [showSpending, setShowSpending] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

  const handleTabClick = (tab: 'expense' | 'transfer' | 'allowance') => {
    setActiveTab(tab);
    if (tab === 'allowance') {
      setShowAllowance(true);
    } else if (tab === 'expense') {
      setShowSpending(true);
    } else if (tab === 'transfer') {
      setShowTransfer(true);
    }
  };

  const handleClose = () => {
    setShowAllowance(false);
    setShowSpending(false);
    setShowTransfer(false);
    onClose();
  };

  const handleSuccess = () => {
    setShowAllowance(false);
    setShowSpending(false);
    setShowTransfer(false);
    onSuccess();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md rounded-2xl bg-white shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 border-b border-clay-200">
              <h2 className="text-xl font-semibold text-clay-900">
                {t('modal.action.title')}
              </h2>
              <button
                onClick={handleClose}
                className="rounded-full p-1 text-clay-500 hover:bg-clay-100 hover:text-clay-700"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="flex border-b border-clay-200">
              <button
                onClick={() => handleTabClick('expense')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition ${
                  activeTab === 'expense'
                    ? 'text-clay-900 border-b-2 border-clay-600'
                    : 'text-clay-600 hover:text-clay-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiShoppingBag size={16} />
                  {t('modal.action.expense')}
                </div>
              </button>
              <button
                onClick={() => handleTabClick('transfer')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition ${
                  activeTab === 'transfer'
                    ? 'text-clay-900 border-b-2 border-clay-600'
                    : 'text-clay-600 hover:text-clay-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiArrowRight size={16} />
                  {t('modal.action.transfer')}
                </div>
              </button>
              <button
                onClick={() => handleTabClick('allowance')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition ${
                  activeTab === 'allowance'
                    ? 'text-clay-900 border-b-2 border-clay-600'
                    : 'text-clay-600 hover:text-clay-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FiPlus size={16} />
                  {t('modal.action.allowance')}
                </div>
              </button>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      <AddAllowanceModal
        isOpen={showAllowance}
        onClose={() => setShowAllowance(false)}
        onSuccess={handleSuccess}
        onError={onError}
      />
      <AddSpendingModal
        isOpen={showSpending}
        onClose={() => setShowSpending(false)}
        onSuccess={handleSuccess}
        onError={onError}
        initialBucket={initialBucket}
        goal={goal}
      />
      <TransferModal
        isOpen={showTransfer}
        onClose={() => setShowTransfer(false)}
        onSuccess={handleSuccess}
        onError={onError}
        fromBucket={initialBucket}
      />
    </>
  );
}

