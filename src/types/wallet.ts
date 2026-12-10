import type { Timestamp } from 'firebase/firestore';

export type CurrencyCode = 'BRL' | 'USD' | 'EUR';
export type AccountType = 'checking' | 'savings' | 'investment' | 'cash';
export type AccountAccent = 'slate' | 'emerald' | 'indigo' | 'amber' | 'rose';
export type CardBrand = 'visa' | 'mastercard' | 'elo' | 'amex';
export type CardMode = 'credit' | 'debit';
export type CardTheme = 'obsidian' | 'emerald' | 'titanium' | 'navy';
export type TransactionType = 'income' | 'expense' | 'transfer';
export type WalletView = 'overview' | 'accounts' | 'transactions' | 'goals';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  OPTIONAL_ID_REGEX: /^[a-zA-Z0-9_-]*$/,
  DATE_REGEX: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  LAST4_REGEX: /^[0-9]{4}$/,
  MAX_NAME_LEN: 80,
  MAX_DISPLAY_NAME_LEN: 120,
  MAX_DESC_LEN: 120,
  MAX_CATEGORY_LEN: 50,
  MAX_NOTES_LEN: 300,
  MAX_CENTS: 100000000000,
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  currency: CurrencyCode;
  seededDemo: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface WalletAccount {
  id: string;
  ownerId: string;
  name: string;
  institution: string;
  type: AccountType;
  balanceCents: number;
  accent: AccountAccent;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface WalletCard {
  id: string;
  ownerId: string;
  name: string;
  brand: CardBrand;
  mode: CardMode;
  last4: string;
  limitCents: number;
  usedCents: number;
  closingDay: number;
  dueDay: number;
  linkedAccountId: string;
  theme: CardTheme;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface WalletTransaction {
  id: string;
  ownerId: string;
  type: TransactionType;
  description: string;
  amountCents: number;
  category: string;
  date: string; // YYYY-MM-DD
  accountId: string;
  toAccountId: string;
  cardId: string;
  notes: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface WalletGoal {
  id: string;
  ownerId: string;
  name: string;
  targetCents: number;
  currentCents: number;
  deadline: string; // YYYY-MM-DD or ''
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  checking: 'Conta Corrente',
  savings: 'Poupança',
  investment: 'Investimentos',
  cash: 'Dinheiro em Espécie',
};

export const CARD_BRAND_LABELS: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  elo: 'Elo',
  amex: 'American Express',
};

export const INCOME_CATEGORIES = [
  'Salário',
  'Freelance',
  'Rendimentos',
  'Reembolso',
  'Vendas',
  'Outros',
] as const;

export const EXPENSE_CATEGORIES = [
  'Alimentação',
  'Moradia',
  'Transporte',
  'Saúde',
  'Lazer',
  'Assinaturas',
  'Educação',
  'Compras',
  'Fatura do Cartão',
  'Outros',
] as const;

export const TRANSFER_CATEGORIES = [
  'Pix entre contas',
  'Transferência',
  'Aporte em reserva',
  'Resgate de meta',
] as const;
