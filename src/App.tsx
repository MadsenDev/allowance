import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiShoppingBag, FiHeart, FiPlus, FiSettings, FiStar } from 'react-icons/fi';
import { FaPiggyBank, FaCoins } from 'react-icons/fa';
import {
  initDB,
  getBucketBalances,
  getLedgerEntries,
  getSavingsGoals,
  getSettings,
  deleteSavingsGoal,
} from './lib/db';
import { t, formatCurrency, formatDate, setLocale } from './lib/i18n';
import SavingsGoalModal from './components/SavingsGoalModal';
import SettingsModal from './components/SettingsModal';
import ConfirmModal from './components/ConfirmModal';
import AlertModal from './components/AlertModal';
import FloatingActionMenu from './components/FloatingActionMenu';
import GoalCelebration from './components/GoalCelebration';
import { BucketSkeleton, HistorySkeleton } from './components/SkeletonLoader';

interface Bucket {
  id: 'spend' | 'save' | 'give';
  title: string;
  description: string;
  amount: number;
  icon: typeof FiShoppingBag;
}

export default function App() {
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSetGoal, setShowSetGoal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({ currency: 'NOK', locale: 'nb-NO' });
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<string | null>(null);
  const [alert, setAlert] = useState<{ isOpen: boolean; title: string; message: string; variant: 'success' | 'error' | 'info' }>({
    isOpen: false,
    title: '',
    message: '',
    variant: 'info',
  });
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebratedGoal, setCelebratedGoal] = useState<string>('');
  const [previousBalances, setPreviousBalances] = useState<{ spend: number; save: number; give: number } | null>(null);
  const [previousGoal, setPreviousGoal] = useState<any>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await initDB();
      const appSettings = await getSettings();
      setSettings(appSettings);
      setLocale(appSettings.locale as any);
      await loadData();
    } catch (error) {
      console.error('Error initializing app:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const groupHistoryByDate = (entries: any[], locale: string) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const groups: { [key: string]: any[] } = {
      today: [],
      yesterday: [],
      thisWeek: [],
      earlier: [],
    };

    entries.forEach((entry) => {
      const entryDate = new Date(entry.timestamp);
      const sign = entry.type === 'allowance' ? '+' : entry.type === 'transfer' ? '+' : '-';
      const amount = formatCurrency(entry.amount, settings.currency, locale);
      // Create more informative subtitle
      let subtitle = '';
      if (entry.type === 'allowance') {
        subtitle = `${t('history.allowance')} • ${t(`bucket.${entry.bucket}`)}`;
      } else if (entry.type === 'transfer') {
        subtitle = `${t('modal.action.transfer')} • ${t(`bucket.${entry.bucket}`)}`;
      } else if (entry.type === 'spend') {
        subtitle = `${t('history.spending')} • ${t(`bucket.${entry.bucket}`)}`;
      }
      subtitle += ` • ${formatDate(entry.timestamp, locale)}`;

      const formatted = {
        id: entry.id,
        title: entry.description,
        subtitle,
        amount: `${sign}${amount}`,
        timestamp: entry.timestamp,
      };

      if (entryDate.toDateString() === today.toDateString()) {
        groups.today.push(formatted);
      } else if (entryDate.toDateString() === yesterday.toDateString()) {
        groups.yesterday.push(formatted);
      } else if (entryDate > weekAgo) {
        groups.thisWeek.push(formatted);
      } else {
        groups.earlier.push(formatted);
      }
    });

    const result: any[] = [];
    if (groups.today.length > 0) {
      result.push({ type: 'group', label: t('history.group.today'), items: groups.today });
    }
    if (groups.yesterday.length > 0) {
      result.push({ type: 'group', label: t('history.group.yesterday'), items: groups.yesterday });
    }
    if (groups.thisWeek.length > 0) {
      result.push({ type: 'group', label: t('history.group.thisWeek'), items: groups.thisWeek });
    }
    if (groups.earlier.length > 0) {
      result.push({ type: 'group', label: t('history.group.earlier'), items: groups.earlier });
    }

    return result;
  };

  const loadData = async () => {
    try {
      const [balances, entries, savingsGoals, appSettings] = await Promise.all([
        getBucketBalances(),
        getLedgerEntries(),
        getSavingsGoals(),
        getSettings(),
      ]);

      // Check for goal completion
      const currentGoal = savingsGoals.find((g) => g.bucket === 'save');
      if (previousGoal && currentGoal && previousBalances) {
        const wasComplete = previousBalances.save >= previousGoal.targetAmount;
        const isComplete = balances.save >= currentGoal.targetAmount;
        if (!wasComplete && isComplete) {
          setCelebratedGoal(currentGoal.description);
          setShowCelebration(true);
        }
      }
      setPreviousGoal(currentGoal || null);
      setPreviousBalances(balances);

      // Update buckets with real balances
      const bucketData: Bucket[] = [
        {
          id: 'spend',
          title: t('bucket.spend'),
          description: t('bucket.spend.description'),
          amount: balances.spend,
          icon: FiShoppingBag,
        },
        {
          id: 'save',
          title: t('bucket.save'),
          description: t('bucket.save.description'),
          amount: balances.save,
          icon: FaPiggyBank,
        },
        {
          id: 'give',
          title: t('bucket.give'),
          description: t('bucket.give.description'),
          amount: balances.give,
          icon: FiHeart,
        },
      ];
      setBuckets(bucketData);

      // Group history by date
      const groupedHistory = groupHistoryByDate(entries.slice(0, 20), appSettings.locale);
      setHistory(groupedHistory);
      setGoals(savingsGoals);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleRefresh = () => {
    loadData();
  };

  const totalBalance = buckets.reduce((sum, bucket) => sum + bucket.amount, 0);

  if (isLoading) {
    return (
      <div className="min-h-screen px-6 py-10 bg-clay-50">
        <div className="space-y-3 mb-10">
          <div className="h-4 w-32 bg-clay-200 rounded animate-pulse" />
          <div className="h-8 w-64 bg-clay-200 rounded animate-pulse" />
          <div className="h-4 w-96 bg-clay-200 rounded animate-pulse" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <BucketSkeleton />
          <BucketSkeleton />
          <BucketSkeleton />
        </div>
        <div className="mt-12 space-y-3">
          <div className="h-6 w-32 bg-clay-200 rounded animate-pulse" />
          <HistorySkeleton />
          <HistorySkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-10 bg-clay-50">
      <header className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm uppercase tracking-[0.2em] text-clay-500">
            {t('app.subtitle')}
          </p>
          <button
            onClick={() => setShowSettings(true)}
            className="rounded-full p-2 text-clay-500 hover:bg-clay-100 hover:text-clay-700 transition"
            aria-label={t('button.settings')}
          >
            <FiSettings size={20} />
          </button>
        </div>
        <h1 className="text-3xl font-semibold text-clay-900">{t('app.title')}</h1>
        <p className="text-base text-clay-700 max-w-xl">{t('app.description')}</p>
        {totalBalance > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-clay-100 px-4 py-2"
          >
            <span className="text-sm font-medium text-clay-600">{t('balance.total')}:</span>
            <span className="text-lg font-bold text-clay-900">
              {formatCurrency(totalBalance, settings.currency, settings.locale)}
            </span>
          </motion.div>
        )}
      </header>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {buckets.map((bucket, index) => {
          const Icon = bucket.icon;
          const goal = goals.find((g) => g.bucket === bucket.id);
          const progress = goal
            ? Math.min((bucket.amount / goal.targetAmount) * 100, 100)
            : 0;

          const bucketColors = {
            spend: {
              iconBg: 'bg-spend-100',
              iconColor: 'text-spend-600',
              border: 'border-spend-200',
              button: 'border-spend-200 text-spend-700 hover:bg-spend-50',
              progress: 'bg-spend-500',
            },
            save: {
              iconBg: 'bg-save-100',
              iconColor: 'text-save-600',
              border: 'border-save-200',
              button: 'border-save-200 text-save-700 hover:bg-save-50',
              progress: 'bg-save-500',
            },
            give: {
              iconBg: 'bg-give-100',
              iconColor: 'text-give-600',
              border: 'border-give-200',
              button: 'border-give-200 text-give-700 hover:bg-give-50',
              progress: 'bg-give-500',
            },
          };

          const colors = bucketColors[bucket.id];

          return (
            <motion.div
              key={bucket.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.3 }}
              className={`rounded-2xl border ${colors.border} bg-white p-5 shadow-sm hover:shadow-md transition-shadow`}
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-full ${colors.iconBg} p-2.5 ${colors.iconColor}`}>
                  <Icon size={20} />
                </div>
                <motion.span
                  key={`${bucket.id}-${bucket.amount}`}
                  initial={{ scale: 1.2, color: '#22c55e' }}
                  animate={{ scale: 1, color: '#1f2937' }}
                  transition={{ duration: 0.4 }}
                  className="text-2xl font-bold text-clay-900"
                >
                  {formatCurrency(
                    bucket.amount,
                    settings.currency,
                    settings.locale
                  )}
                </motion.span>
              </div>
              <div className="mt-4 space-y-1">
                <h2 className="text-lg font-semibold text-clay-900">
                  {bucket.title}
                </h2>
                <p className="text-sm text-clay-600">{bucket.description}</p>
              </div>
              {goal && bucket.id === 'save' && (
                <div className="mt-4 space-y-1">
                  <div className="flex items-center justify-between text-xs text-clay-600">
                    <span>{goal.description}</span>
                    <span>
                      {formatCurrency(
                        bucket.amount,
                        settings.currency,
                        settings.locale
                      )}{' '}
                      /{' '}
                      {formatCurrency(
                        goal.targetAmount,
                        settings.currency,
                        settings.locale
                      )}
                    </span>
                  </div>
                  <div className="h-2 bg-clay-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className={`h-full ${colors.progress} rounded-full`}
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-2">
                    <button
                      onClick={() => setShowSetGoal(true)}
                      className="text-save-600 hover:text-save-700 text-xs font-medium"
                    >
                      {t('button.edit')}
                    </button>
                    <span className="text-clay-300">•</span>
                    <button
                      onClick={() => {
                        setGoalToDelete(goal.id);
                        setShowConfirmDelete(true);
                      }}
                      className="text-clay-600 hover:text-clay-700 text-xs font-medium"
                    >
                      {t('button.delete')}
                    </button>
                  </div>
                </div>
              )}
              {bucket.id === 'save' && !goal && (
                <button
                  onClick={() => setShowSetGoal(true)}
                  className="mt-4 text-xs text-save-600 hover:text-save-700 font-medium"
                >
                  {t('button.setGoal')}
                </button>
              )}
            </motion.div>
          );
        })}
      </section>

      <section className="mt-12 space-y-4">
        <h3 className="text-lg font-semibold text-clay-900">
          {t('history.title')}
        </h3>
        <div className="space-y-4">
          {history.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border-2 border-dashed border-clay-300 bg-clay-50 px-6 py-12 text-center"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="inline-block mb-4"
              >
                <FaCoins size={48} className="text-clay-400" />
              </motion.div>
              <h3 className="text-lg font-semibold text-clay-900 mb-2">
                {t('empty.noActivity.title')}
              </h3>
              <p className="text-sm text-clay-600 mb-6 max-w-sm mx-auto">
                {t('empty.noActivity.description')}
              </p>
              <button
                onClick={() => {
                  // Trigger the floating action menu to open
                  const event = new KeyboardEvent('keydown', { key: '+' });
                  window.dispatchEvent(event);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-clay-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-clay-700 transition"
              >
                <FiPlus size={16} />
                {t('empty.noActivity.action')}
              </button>
            </motion.div>
          ) : (
            history.map((group, groupIdx) => {
              if (group.type === 'group') {
                return (
                  <div key={group.label} className="space-y-2">
                    <h4 className="text-xs font-semibold text-clay-500 uppercase tracking-wider px-1">
                      {group.label}
                    </h4>
                    {group.items.map((item: any, idx: number) => {
                      const isPositive = item.amount.startsWith('+');
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: (groupIdx * 0.1) + (idx * 0.03), duration: 0.2 }}
                          className="flex items-center justify-between rounded-2xl border border-clay-200 bg-white px-4 py-3 hover:shadow-sm transition-shadow"
                        >
                          <div>
                            <p className="font-medium text-clay-900">{item.title}</p>
                            <p className="text-sm text-clay-600">{item.subtitle}</p>
                          </div>
                          <span
                            className={`text-base font-bold ${
                              isPositive ? 'text-save-600' : 'text-spend-600'
                            }`}
                          >
                            {item.amount}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                );
              }
              return null;
            })
          )}
        </div>
      </section>

      <FloatingActionMenu
        onSuccess={handleRefresh}
        onError={(message) =>
          setAlert({
            isOpen: true,
            title: t('alert.error'),
            message,
            variant: 'error',
          })
        }
        goals={goals}
        currency={settings.currency}
        locale={settings.locale}
      />
      <SavingsGoalModal
        isOpen={showSetGoal}
        onClose={() => setShowSetGoal(false)}
        onSuccess={handleRefresh}
        onError={(message) =>
          setAlert({
            isOpen: true,
            title: t('alert.error'),
            message,
            variant: 'error',
          })
        }
        goal={goals.find(g => g.bucket === 'save') || null}
      />
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSettingsChange={() => {
          initializeApp();
        }}
        onError={(message) =>
          setAlert({
            isOpen: true,
            title: t('alert.error'),
            message,
            variant: 'error',
          })
        }
        onSuccess={(message) =>
          setAlert({
            isOpen: true,
            title: t('alert.success'),
            message,
            variant: 'success',
          })
        }
      />
      <ConfirmModal
        isOpen={showConfirmDelete}
        onClose={() => {
          setShowConfirmDelete(false);
          setGoalToDelete(null);
        }}
        onConfirm={async () => {
          if (goalToDelete) {
            try {
              await deleteSavingsGoal(goalToDelete);
              handleRefresh();
            } catch (error) {
              console.error('Error deleting goal:', error);
              setAlert({
                isOpen: true,
                title: t('alert.error'),
                message: 'Kunne ikke slette sparemål',
                variant: 'error',
              });
            }
          }
        }}
        title={t('confirm.deleteGoal.title')}
        message={t('confirm.deleteGoal.message')}
        confirmText={t('button.deleteConfirm')}
        confirmVariant="danger"
      />
      <AlertModal
        isOpen={alert.isOpen}
        onClose={() => setAlert({ ...alert, isOpen: false })}
        title={alert.title}
        message={alert.message}
        variant={alert.variant}
      />
      <GoalCelebration
        isOpen={showCelebration}
        onClose={() => setShowCelebration(false)}
        goalName={celebratedGoal}
      />
    </div>
  );
}
