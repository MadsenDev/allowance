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
      <div className="min-h-screen px-4 py-6 bg-gradient-to-br from-sky-50 via-white to-save-50">
        <div className="space-y-4 mb-8">
          <div className="h-6 w-40 bg-sky-200 rounded-xl animate-pulse" />
          <div className="h-12 w-64 bg-gradient-to-r from-sky-300 to-spend-300 rounded-xl animate-pulse" />
          <div className="h-5 w-96 bg-clay-200 rounded-xl animate-pulse" />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <BucketSkeleton />
          <BucketSkeleton />
          <BucketSkeleton />
        </div>
        <div className="mt-10 space-y-4">
          <div className="h-8 w-48 bg-clay-200 rounded-xl animate-pulse" />
          <HistorySkeleton />
          <HistorySkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6 bg-gradient-to-br from-sky-50 via-white to-save-50">
      <header className="space-y-4 mb-8">
        <div className="flex items-center justify-between">
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-base font-bold uppercase tracking-wider text-sky-600"
          >
            {t('app.subtitle')}
          </motion.p>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowSettings(true)}
            className="rounded-full p-3 bg-white shadow-md text-clay-600 hover:bg-sky-50 hover:text-sky-600 transition"
            aria-label={t('button.settings')}
          >
            <FiSettings size={24} />
          </motion.button>
        </div>
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-bold bg-gradient-to-r from-sky-600 via-spend-600 to-save-600 bg-clip-text text-transparent"
        >
          {t('app.title')}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-lg text-clay-700 max-w-xl font-medium"
        >
          {t('app.description')}
        </motion.p>
        {totalBalance > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-sky-500 to-spend-500 px-6 py-4 shadow-lg"
          >
            <FaCoins size={28} className="text-white" />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-white/90">{t('balance.total')}</span>
              <span className="text-2xl font-bold text-white">
                {formatCurrency(totalBalance, settings.currency, settings.locale)}
              </span>
            </div>
          </motion.div>
        )}
      </header>

      <section className="mt-8 grid gap-6 md:grid-cols-3">
        {buckets.map((bucket, index) => {
          const Icon = bucket.icon;
          const goal = goals.find((g) => g.bucket === bucket.id);
          const progress = goal
            ? Math.min((bucket.amount / goal.targetAmount) * 100, 100)
            : 0;

          const bucketColors = {
            spend: {
              gradient: 'from-spend-400 to-spend-600',
              iconBg: 'bg-spend-500',
              iconColor: 'text-white',
              cardBg: 'bg-gradient-to-br from-spend-50 to-spend-100',
              text: 'text-spend-800',
              progress: 'bg-spend-500',
              button: 'bg-spend-500 hover:bg-spend-600 text-white',
            },
            save: {
              gradient: 'from-save-400 to-save-600',
              iconBg: 'bg-save-500',
              iconColor: 'text-white',
              cardBg: 'bg-gradient-to-br from-save-50 to-save-100',
              text: 'text-save-800',
              progress: 'bg-save-500',
              button: 'bg-save-500 hover:bg-save-600 text-white',
            },
            give: {
              gradient: 'from-give-400 to-give-600',
              iconBg: 'bg-give-500',
              iconColor: 'text-white',
              cardBg: 'bg-gradient-to-br from-give-50 to-give-100',
              text: 'text-give-800',
              progress: 'bg-give-500',
              button: 'bg-give-500 hover:bg-give-600 text-white',
            },
          };

          const colors = bucketColors[bucket.id];

          return (
            <motion.div
              key={bucket.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.4, type: "spring" }}
              whileHover={{ y: -8, scale: 1.02 }}
              className={`rounded-3xl ${colors.cardBg} p-6 shadow-xl border-2 border-white/50`}
            >
              <div className="flex items-start justify-between mb-4">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className={`rounded-2xl ${colors.iconBg} p-4 shadow-lg`}
                >
                  <Icon size={32} className={colors.iconColor} />
                </motion.div>
                <motion.span
                  key={`${bucket.id}-${bucket.amount}`}
                  initial={{ scale: 1.3, color: '#22c55e' }}
                  animate={{ scale: 1, color: colors.text }}
                  transition={{ duration: 0.5, type: "spring" }}
                  className={`text-3xl font-extrabold ${colors.text}`}
                >
                  {formatCurrency(
                    bucket.amount,
                    settings.currency,
                    settings.locale
                  )}
                </motion.span>
              </div>
              <div className="space-y-2 mb-4">
                <h2 className={`text-2xl font-bold ${colors.text}`}>
                  {bucket.title}
                </h2>
                <p className={`text-base font-medium ${colors.text} opacity-80`}>
                  {bucket.description}
                </p>
              </div>
              {goal && bucket.id === 'save' && (
                <div className="mt-6 space-y-3 bg-white/60 rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-bold ${colors.text}`}>{goal.description}</span>
                    <span className={`text-sm font-bold ${colors.text}`}>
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
                  <div className="h-4 bg-white rounded-full overflow-hidden shadow-inner">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.8, delay: index * 0.1, type: "spring" }}
                      className={`h-full ${colors.progress} rounded-full shadow-lg`}
                    />
                  </div>
                  <div className="flex items-center justify-end gap-3 mt-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowSetGoal(true)}
                      className={`px-4 py-2 rounded-xl text-sm font-bold ${colors.button} shadow-md`}
                    >
                      {t('button.edit')}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setGoalToDelete(goal.id);
                        setShowConfirmDelete(true);
                      }}
                      className="px-4 py-2 rounded-xl text-sm font-bold bg-clay-200 hover:bg-clay-300 text-clay-800 shadow-md"
                    >
                      {t('button.delete')}
                    </motion.button>
                  </div>
                </div>
              )}
              {bucket.id === 'save' && !goal && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowSetGoal(true)}
                  className={`mt-4 w-full px-4 py-3 rounded-xl text-base font-bold ${colors.button} shadow-lg`}
                >
                  {t('button.setGoal')}
                </motion.button>
              )}
            </motion.div>
          );
        })}
      </section>

      <section className="mt-10 space-y-6">
        <motion.h3
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-bold text-clay-800"
        >
          {t('history.title')}
        </motion.h3>
        <div className="space-y-4">
          {history.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border-4 border-dashed border-sky-300 bg-gradient-to-br from-sky-50 to-white px-8 py-16 text-center shadow-lg"
            >
              <motion.div
                animate={{ 
                  y: [0, -12, 0],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="inline-block mb-6"
              >
                <FaCoins size={64} className="text-sky-400" />
              </motion.div>
              <h3 className="text-2xl font-bold text-clay-800 mb-3">
                {t('empty.noActivity.title')}
              </h3>
              <p className="text-lg text-clay-600 mb-8 max-w-sm mx-auto font-medium">
                {t('empty.noActivity.description')}
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  // Trigger the floating action menu to open
                  const event = new KeyboardEvent('keydown', { key: '+' });
                  window.dispatchEvent(event);
                }}
                className="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-sky-500 to-spend-500 px-8 py-4 text-lg font-bold text-white shadow-xl hover:shadow-2xl transition"
              >
                <FiPlus size={24} />
                {t('empty.noActivity.action')}
              </motion.button>
            </motion.div>
          ) : (
            history.map((group, groupIdx) => {
              if (group.type === 'group') {
                return (
                  <div key={group.label} className="space-y-3">
                    <h4 className="text-base font-bold text-clay-600 uppercase tracking-wider px-2">
                      {group.label}
                    </h4>
                    {group.items.map((item: any, idx: number) => {
                      const isPositive = item.amount.startsWith('+');
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: (groupIdx * 0.1) + (idx * 0.03), duration: 0.3 }}
                          whileHover={{ x: 4, scale: 1.01 }}
                          className="flex items-center justify-between rounded-2xl border-2 border-white bg-white px-5 py-4 shadow-md hover:shadow-lg transition-shadow"
                        >
                          <div className="flex-1">
                            <p className="text-lg font-bold text-clay-900 mb-1">{item.title}</p>
                            <p className="text-sm text-clay-600 font-medium">{item.subtitle}</p>
                          </div>
                          <span
                            className={`text-2xl font-extrabold ml-4 ${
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
