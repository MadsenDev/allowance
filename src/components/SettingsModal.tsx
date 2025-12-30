import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiDownload, FiUpload } from 'react-icons/fi';
import { getSettings, saveSettings, exportData, importData } from '../lib/db';
import { t, setLocale, getLocale, type Locale } from '../lib/i18n';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange: () => void;
  onError: (message: string) => void;
  onSuccess: (message: string) => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  onSettingsChange,
  onError,
  onSuccess,
}: SettingsModalProps) {
  const [currency, setCurrency] = useState('NOK');
  const [locale, setLocaleState] = useState<Locale>('nb-NO');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadSettings();
    }
  }, [isOpen]);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const settings = await getSettings();
      setCurrency(settings.currency);
      setLocaleState(settings.locale as Locale);
      setLocale(settings.locale as Locale);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveSettings({
        currency,
        locale,
        currencyCode: currency,
      });
      setLocale(locale);
      onSettingsChange();
      onClose();
    } catch (error) {
      console.error('Error saving settings:', error);
      onError('Kunne ikke lagre innstillinger');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `allowance-backup-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting:', error);
      onError('Kunne ikke eksportere data');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        await importData(text);
        onSuccess('Data importert!');
        onSettingsChange();
        onClose();
      } catch (error) {
        console.error('Error importing:', error);
        onError('Kunne ikke importere data');
      }
    };
    input.click();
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
          className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-clay-900">
              {t('settings.title')}
            </h2>
            <button
              onClick={onClose}
              className="rounded-full p-1 text-clay-500 hover:bg-clay-100 hover:text-clay-700"
            >
              <FiX size={20} />
            </button>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-clay-500">Laster...</div>
          ) : (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-clay-700 mb-2">
                  {t('settings.currency')}
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                >
                  <option value="NOK">NOK (kr)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="SEK">SEK (kr)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-clay-700 mb-2">
                  {t('settings.language')}
                </label>
                <select
                  value={locale}
                  onChange={(e) => setLocaleState(e.target.value as Locale)}
                  className="w-full rounded-lg border border-clay-200 px-4 py-2 text-clay-900 focus:border-clay-400 focus:outline-none"
                >
                  <option value="nb-NO">Norsk</option>
                  <option value="en-US">English</option>
                  <option value="sv-SE">Svenska</option>
                </select>
              </div>

              <div className="border-t border-clay-200 pt-4">
                <h3 className="text-sm font-medium text-clay-700 mb-3">
                  {t('settings.export')}
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={handleExport}
                    className="w-full flex items-center justify-center gap-2 rounded-full border border-clay-200 px-4 py-2 text-sm font-medium text-clay-700 transition hover:border-clay-300"
                  >
                    <FiDownload size={16} />
                    {t('button.export')}
                  </button>
                  <button
                    onClick={handleImport}
                    className="w-full flex items-center justify-center gap-2 rounded-full border border-clay-200 px-4 py-2 text-sm font-medium text-clay-700 transition hover:border-clay-300"
                  >
                    <FiUpload size={16} />
                    {t('button.import')}
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={onClose}
                  className="flex-1 rounded-full border border-clay-200 px-4 py-2 text-sm font-medium text-clay-700 transition hover:border-clay-300"
                >
                  {t('button.cancel')}
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 rounded-full bg-clay-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-clay-700 disabled:opacity-50"
                >
                  {isSaving ? 'Lagrer...' : t('button.save')}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

