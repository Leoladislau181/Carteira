import { todayISO } from './format';
import type { WalletTransaction } from '../types/wallet';

export function formatRelativeDayLabel(dateStr: string): string {
  if (!dateStr || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dateStr)) return dateStr;
  const today = todayISO();
  if (dateStr === today) return 'Hoje';

  const [ty, tm, td] = today.split('-').map(Number);
  const yesterdayDate = new Date(ty, tm - 1, td - 1);
  const yesterdayStr = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;
  if (dateStr === yesterdayStr) return 'Ontem';

  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: y !== ty ? 'numeric' : undefined,
  }).format(date);
}

export function groupTransactionsByDate(
  transactions: WalletTransaction[],
): Array<{ date: string; label: string; items: WalletTransaction[] }> {
  const groups = new Map<string, WalletTransaction[]>();
  for (const tx of transactions) {
    const existing = groups.get(tx.date);
    if (existing) {
      existing.push(tx);
    } else {
      groups.set(tx.date, [tx]);
    }
  }
  return Array.from(groups.entries()).map(([date, items]) => ({
    date,
    label: formatRelativeDayLabel(date),
    items,
  }));
}
