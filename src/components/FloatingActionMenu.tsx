import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiShoppingBag, FiArrowRight, FiX } from 'react-icons/fi';
import { t } from '../lib/i18n';
import { type SavingsGoal } from '../lib/db';
import AddAllowanceModal from './AddAllowanceModal';
import AddSpendingModal from './AddSpendingModal';
import TransferModal from './TransferModal';

interface FloatingActionMenuProps {
  onSuccess: () => void;
  onError: (message: string) => void;
  initialBucket?: 'spend' | 'save' | 'give';
  goals?: SavingsGoal[];
}

export default function FloatingActionMenu({
  onSuccess,
  onError,
  initialBucket,
  goals = [],
  currency = 'NOK',
  locale = 'nb-NO',
}: FloatingActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAllowance, setShowAllowance] = useState(false);
  const [showSpending, setShowSpending] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

  // Expose open function for keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '+' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement;
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA' && !target.isContentEditable) {
          e.preventDefault();
          setIsOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const menuItems = [
    {
      id: 'expense',
      label: t('modal.action.expense'),
      icon: FiShoppingBag,
      onClick: () => {
        setShowSpending(true);
        setIsOpen(false);
      },
    },
    {
      id: 'transfer',
      label: t('modal.action.transfer'),
      icon: FiArrowRight,
      onClick: () => {
        setShowTransfer(true);
        setIsOpen(false);
      },
    },
    {
      id: 'allowance',
      label: t('modal.action.allowance'),
      icon: FiPlus,
      onClick: () => {
        setShowAllowance(true);
        setIsOpen(false);
      },
    },
  ];

  const handleSuccess = () => {
    setShowAllowance(false);
    setShowSpending(false);
    setShowTransfer(false);
    onSuccess();
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-40">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-16 right-0 mb-2 flex flex-col gap-2"
            >
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, x: 20, scale: 0.8 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 20, scale: 0.8 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={item.onClick}
                    className="flex items-center gap-3 rounded-full bg-white px-4 py-3 shadow-lg border border-clay-200 text-clay-900 hover:bg-clay-50 transition whitespace-nowrap"
                  >
                    <Icon size={20} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className={`rounded-full p-4 text-white shadow-lg transition ${
            isOpen ? 'bg-clay-700' : 'bg-clay-600 hover:bg-clay-700'
          }`}
          aria-label={t('modal.action.title')}
          title={`${t('modal.action.title')} (+)`}
        >
          <motion.div
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <FiPlus size={24} />
          </motion.div>
        </motion.button>
      </div>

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
        goals={goals}
        currency={currency}
        locale={locale}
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

