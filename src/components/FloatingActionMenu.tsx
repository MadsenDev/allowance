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
      color: 'from-spend-500 to-spend-600',
      onClick: () => {
        setShowSpending(true);
        setIsOpen(false);
      },
    },
    {
      id: 'transfer',
      label: t('modal.action.transfer'),
      icon: FiArrowRight,
      color: 'from-sky-500 to-sky-600',
      onClick: () => {
        setShowTransfer(true);
        setIsOpen(false);
      },
    },
    {
      id: 'allowance',
      label: t('modal.action.allowance'),
      icon: FiPlus,
      color: 'from-save-500 to-save-600',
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
      <div className="fixed bottom-8 right-8 z-40">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-20 right-0 mb-4 flex flex-col gap-3"
            >
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, x: 30, scale: 0.5, rotate: -180 }}
                    animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, x: 30, scale: 0.5, rotate: -180 }}
                    transition={{ 
                      delay: index * 0.08,
                      type: "spring",
                      stiffness: 200,
                      damping: 15
                    }}
                    whileHover={{ scale: 1.1, x: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={item.onClick}
                    className={`flex items-center gap-4 rounded-2xl bg-gradient-to-r ${item.color} px-6 py-4 shadow-2xl text-white hover:shadow-3xl transition whitespace-nowrap`}
                  >
                    <Icon size={24} />
                    <span className="text-base font-bold">{item.label}</span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(!isOpen)}
          className={`rounded-full p-5 text-white shadow-2xl transition ${
            isOpen 
              ? 'bg-gradient-to-r from-clay-600 to-clay-700' 
              : 'bg-gradient-to-r from-sky-500 to-spend-500 hover:from-sky-600 hover:to-spend-600'
          }`}
          aria-label={t('modal.action.title')}
          title={`${t('modal.action.title')} (+)`}
        >
          <motion.div
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.3, type: "spring" }}
          >
            <FiPlus size={28} />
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

