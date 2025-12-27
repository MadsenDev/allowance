import { motion } from 'framer-motion';
import { FiArrowRight, FiPiggyBank, FiHeart } from 'react-icons/fi';

const buckets = [
  {
    title: 'Spend',
    description: 'Things you want now.',
    amount: '120 kr',
    icon: FiArrowRight,
  },
  {
    title: 'Save',
    description: 'Something bigger later.',
    amount: '180 kr',
    icon: FiPiggyBank,
  },
  {
    title: 'Give',
    description: 'Share with someone else.',
    amount: '60 kr',
    icon: FiHeart,
  },
];

const history = [
  {
    title: 'Allowance',
    subtitle: 'Weekly • Today',
    amount: '+300 kr',
  },
  {
    title: 'Book store',
    subtitle: 'Spend • Yesterday',
    amount: '-80 kr',
  },
];

export default function App() {
  return (
    <div className="min-h-screen px-6 py-10">
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-clay-500">
          Family ritual
        </p>
        <h1 className="text-3xl font-semibold text-clay-900">
          Allowance, explained by choices
        </h1>
        <p className="text-base text-clay-700 max-w-xl">
          Log the weekly allowance together, then decide how much to spend, save, or
          give. The app keeps the story calm and honest.
        </p>
      </header>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {buckets.map((bucket, index) => {
          const Icon = bucket.icon;
          return (
            <motion.div
              key={bucket.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-2xl border border-clay-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-full bg-clay-100 p-2 text-clay-700">
                  <Icon size={20} />
                </div>
                <span className="text-sm font-semibold text-clay-700">
                  {bucket.amount}
                </span>
              </div>
              <div className="mt-4 space-y-1">
                <h2 className="text-lg font-semibold text-clay-900">
                  {bucket.title}
                </h2>
                <p className="text-sm text-clay-600">{bucket.description}</p>
              </div>
              <button className="mt-5 w-full rounded-full border border-clay-200 px-4 py-2 text-sm font-medium text-clay-700 transition hover:border-clay-300 hover:text-clay-900">
                Adjust bucket
              </button>
            </motion.div>
          );
        })}
      </section>

      <section className="mt-12 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-clay-900">Recent activity</h3>
          <button className="text-sm font-medium text-clay-700">See history</button>
        </div>
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between rounded-2xl border border-clay-200 bg-white px-4 py-3"
            >
              <div>
                <p className="font-medium text-clay-900">{item.title}</p>
                <p className="text-sm text-clay-600">{item.subtitle}</p>
              </div>
              <span className="text-sm font-semibold text-clay-700">
                {item.amount}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
