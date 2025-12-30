// Localization system
// Text separated from code, easy to expand

import nbNO from './locales/nb-NO';
import enUS from './locales/en-US';
import svSE from './locales/sv-SE';

export type Locale = 'nb-NO' | 'en-US' | 'sv-SE';

export interface Translations {
  'app.title': string;
  'app.subtitle': string;
  'app.description': string;
  'bucket.spend': string;
  'bucket.spend.description': string;
  'bucket.save': string;
  'bucket.save.description': string;
  'bucket.give': string;
  'bucket.give.description': string;
  'bucket.adjust': string;
  'history.title': string;
  'history.seeAll': string;
  'history.allowance': string;
  'history.spending': string;
  'button.addAllowance': string;
  'button.addSpending': string;
  'button.setGoal': string;
  'button.export': string;
  'button.import': string;
  'button.settings': string;
  'button.save': string;
  'button.cancel': string;
  'button.delete': string;
  'button.edit': string;
  'button.recordGiving': string;
  'button.transfer': string;
  'button.deleteConfirm': string;
  'alert.error': string;
  'alert.success': string;
  'alert.info': string;
  'confirm.deleteGoal.title': string;
  'confirm.deleteGoal.message': string;
  'modal.addAllowance.title': string;
  'modal.addAllowance.amount': string;
  'modal.addAllowance.split': string;
  'modal.addSpending.title': string;
  'modal.addSpending.amount': string;
  'modal.addSpending.bucket': string;
  'modal.addSpending.description': string;
  'modal.setGoal.title': string;
  'modal.editGoal.title': string;
  'modal.setGoal.target': string;
  'modal.setGoal.description': string;
  'modal.addSpending.useGoal': string;
  'modal.addSpending.goal': string;
  'modal.addSpending.goalWillBeDeleted': string;
  'modal.transfer.title': string;
  'modal.transfer.amount': string;
  'modal.transfer.from': string;
  'modal.transfer.to': string;
  'modal.action.title': string;
  'modal.action.expense': string;
  'modal.action.transfer': string;
  'modal.action.allowance': string;
  'settings.title': string;
  'settings.currency': string;
  'settings.language': string;
  'settings.export': string;
  'settings.import': string;
  'common.today': string;
  'common.yesterday': string;
  'common.thisWeek': string;
  'common.lastWeek': string;
  'celebration.goalReached': string;
  'empty.noActivity.title': string;
  'empty.noActivity.description': string;
  'empty.noActivity.action': string;
  'balance.total': string;
  'history.group.today': string;
  'history.group.yesterday': string;
  'history.group.thisWeek': string;
  'history.group.earlier': string;
}

const translations: Record<Locale, Translations> = {
  'nb-NO': nbNO,
  'en-US': enUS,
  'sv-SE': svSE,
};

let currentLocale: Locale = 'nb-NO';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(key: keyof Translations): string {
  return translations[currentLocale][key] || key;
}

export function formatCurrency(
  amount: number,
  currency: string = 'NOK',
  locale: string = 'nb-NO'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(timestamp: number, locale: string = 'nb-NO'): string {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return t('common.today');
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return t('common.yesterday');
  }

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
  }).format(date);
}
