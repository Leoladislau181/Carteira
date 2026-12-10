import type { CurrencyCode, WalletAccount, WalletCard, WalletTransaction } from '../types/wallet';

const CURRENCY_LOCALES: Record<CurrencyCode, string> = {
  BRL: 'pt-BR',
  USD: 'en-US',
  EUR: 'de-DE',
};

export function formatCents(
  cents: number,
  currency: CurrencyCode = 'BRL',
  compact = false,
  masked = false,
): string {
  if (masked) return '••••••';
  const value = cents / 100;
  return new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 2,
  }).format(value);
}

export function formatCentsInput(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',');
}

export function parseCurrencyToCents(raw: string): number {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return 0;

  // Handle Brazilian formatting (1.234,56) and standard dot formatting (1234.56)
  let normalized = cleaned;
  if (cleaned.includes(',')) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  }
  const num = Number(normalized);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

export function todayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function currentMonthISO(): string {
  return todayISO().slice(0, 7);
}

export function shiftMonthISO(baseYYYYMM: string, offsetMonths: number): string {
  const [y, m] = baseYYYYMM.split('-').map(Number);
  const date = new Date(y, m - 1 + offsetMonths, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function formatDateBR(dateStr: string): string {
  if (!dateStr || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function formatFullDateBR(dateStr: string): string {
  if (!dateStr || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatMonthLabel(yyyyMm: string): string {
  if (!yyyyMm || !/^[0-9]{4}-[0-9]{2}$/.test(yyyyMm)) return yyyyMm;
  const [y, m] = yyyyMm.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatShortMonth(yyyyMm: string): string {
  if (!yyyyMm || !/^[0-9]{4}-[0-9]{2}$/.test(yyyyMm)) return yyyyMm;
  const [y, m] = yyyyMm.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    month: 'short',
  })
    .format(date)
    .replace('.', '');
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function exportTransactionsCSV(
  transactions: WalletTransaction[],
  accounts: WalletAccount[],
  cards: WalletCard[],
  currency: CurrencyCode,
) {
  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));
  const cardMap = new Map(cards.map((c) => [c.id, `${c.name} (•••• ${c.last4})`]));

  const headers = ['Data', 'Tipo', 'Descrição', 'Categoria', 'Origem/Cartão', 'Destino', 'Valor', 'Observações'];
  const typeLabel = { income: 'Entrada', expense: 'Saída', transfer: 'Transferência' } as const;

  const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

  const rows = transactions.map((tx) => {
    const source = tx.cardId
      ? cardMap.get(tx.cardId) ?? 'Cartão'
      : accountMap.get(tx.accountId) ?? 'Conta';
    const dest = tx.toAccountId ? accountMap.get(tx.toAccountId) ?? '' : '';
    const signedCents = tx.type === 'expense' ? -tx.amountCents : tx.amountCents;
    return [
      tx.date,
      typeLabel[tx.type],
      tx.description,
      tx.category,
      source,
      dest,
      formatCents(signedCents, currency),
      tx.notes,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `carteira-lancamentos-${todayISO()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
