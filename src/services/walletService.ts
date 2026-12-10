import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { shiftMonthISO, todayISO } from '../lib/format';
import {
  VALIDATION_LIMITS,
  type AccountAccent,
  type AccountType,
  type CardBrand,
  type CardMode,
  type CardTheme,
  type CurrencyCode,
  type TransactionType,
  type UserProfile,
  type WalletAccount,
  type WalletCard,
  type WalletGoal,
  type WalletTransaction,
} from '../types/wallet';

function clampInt(val: number, min: number, max: number): number {
  const rounded = Math.round(val);
  return Math.min(max, Math.max(min, rounded));
}

function sanitizeText(text: string, maxLen: number): string {
  return text.trim().slice(0, maxLen);
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const displayName = sanitizeText(
      user.displayName || user.email?.split('@')[0] || 'Titular',
      VALIDATION_LIMITS.MAX_DISPLAY_NAME_LEN,
    );
    const email = sanitizeText(user.email || '', 254);

    await setDoc(ref, {
      uid: user.uid,
      displayName,
      email,
      currency: 'BRL' as CurrencyCode,
      seededDemo: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const createdSnap = await getDoc(ref);
    return createdSnap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  displayName: string,
  currency: CurrencyCode,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: sanitizeText(displayName, VALIDATION_LIMITS.MAX_DISPLAY_NAME_LEN) || 'Titular',
      currency,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface AccountInput {
  name: string;
  institution: string;
  type: AccountType;
  balanceCents: number;
  accent: AccountAccent;
}

export async function createAccount(uid: string, input: AccountInput): Promise<string> {
  const colPath = `users/${uid}/accounts`;
  const ref = doc(collection(db, 'users', uid, 'accounts'));
  try {
    await setDoc(ref, {
      ownerId: uid,
      name: sanitizeText(input.name, VALIDATION_LIMITS.MAX_NAME_LEN),
      institution: sanitizeText(input.institution, VALIDATION_LIMITS.MAX_NAME_LEN),
      type: input.type,
      balanceCents: clampInt(input.balanceCents, -VALIDATION_LIMITS.MAX_CENTS, VALIDATION_LIMITS.MAX_CENTS),
      accent: input.accent,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${colPath}/${ref.id}`);
  }
}

export async function updateAccount(uid: string, accountId: string, input: AccountInput): Promise<void> {
  const path = `users/${uid}/accounts/${accountId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'accounts', accountId), {
      name: sanitizeText(input.name, VALIDATION_LIMITS.MAX_NAME_LEN),
      institution: sanitizeText(input.institution, VALIDATION_LIMITS.MAX_NAME_LEN),
      type: input.type,
      balanceCents: clampInt(input.balanceCents, -VALIDATION_LIMITS.MAX_CENTS, VALIDATION_LIMITS.MAX_CENTS),
      accent: input.accent,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAccount(uid: string, accountId: string): Promise<void> {
  const path = `users/${uid}/accounts/${accountId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'accounts', accountId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CardInput {
  name: string;
  brand: CardBrand;
  mode: CardMode;
  last4: string;
  limitCents: number;
  usedCents?: number;
  closingDay: number;
  dueDay: number;
  linkedAccountId: string;
  theme: CardTheme;
}

export async function createCard(uid: string, input: CardInput): Promise<string> {
  const ref = doc(collection(db, 'users', uid, 'cards'));
  const path = `users/${uid}/cards/${ref.id}`;
  const cleanLast4 = input.last4.replace(/\D/g, '').slice(-4).padStart(4, '0');
  try {
    await setDoc(ref, {
      ownerId: uid,
      name: sanitizeText(input.name, VALIDATION_LIMITS.MAX_NAME_LEN),
      brand: input.brand,
      mode: input.mode,
      last4: cleanLast4,
      limitCents: clampInt(input.limitCents, 0, VALIDATION_LIMITS.MAX_CENTS),
      usedCents: clampInt(input.usedCents ?? 0, 0, VALIDATION_LIMITS.MAX_CENTS),
      closingDay: clampInt(input.closingDay, 1, 31),
      dueDay: clampInt(input.dueDay, 1, 31),
      linkedAccountId: input.linkedAccountId || '',
      theme: input.theme,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCard(uid: string, cardId: string, input: CardInput): Promise<void> {
  const path = `users/${uid}/cards/${cardId}`;
  const cleanLast4 = input.last4.replace(/\D/g, '').slice(-4).padStart(4, '0');
  try {
    await updateDoc(doc(db, 'users', uid, 'cards', cardId), {
      name: sanitizeText(input.name, VALIDATION_LIMITS.MAX_NAME_LEN),
      brand: input.brand,
      mode: input.mode,
      last4: cleanLast4,
      limitCents: clampInt(input.limitCents, 0, VALIDATION_LIMITS.MAX_CENTS),
      closingDay: clampInt(input.closingDay, 1, 31),
      dueDay: clampInt(input.dueDay, 1, 31),
      linkedAccountId: input.linkedAccountId || '',
      theme: input.theme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCard(uid: string, cardId: string): Promise<void> {
  const path = `users/${uid}/cards/${cardId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cards', cardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function payCardInvoice(
  uid: string,
  card: WalletCard,
  account: WalletAccount,
  amountCents: number,
  date: string,
): Promise<void> {
  const cleanAmount = clampInt(amountCents, 1, VALIDATION_LIMITS.MAX_CENTS);
  const path = `users/${uid}/cards/${card.id}`;
  try {
    const batch = writeBatch(db);
    const nextUsed = Math.max(0, card.usedCents - cleanAmount);
    const nextAccountBalance = clampInt(
      account.balanceCents - cleanAmount,
      -VALIDATION_LIMITS.MAX_CENTS,
      VALIDATION_LIMITS.MAX_CENTS,
    );

    batch.update(doc(db, 'users', uid, 'cards', card.id), {
      usedCents: nextUsed,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid, 'accounts', account.id), {
      balanceCents: nextAccountBalance,
      updatedAt: serverTimestamp(),
    });

    const txRef = doc(collection(db, 'users', uid, 'transactions'));
    batch.set(txRef, {
      ownerId: uid,
      type: 'expense' as TransactionType,
      description: sanitizeText(`Pagamento fatura ${card.name}`, VALIDATION_LIMITS.MAX_DESC_LEN),
      amountCents: cleanAmount,
      category: 'Fatura do Cartão',
      date: VALIDATION_LIMITS.DATE_REGEX.test(date) ? date : todayISO(),
      accountId: account.id,
      toAccountId: '',
      cardId: '',
      notes: sanitizeText(`Pagamento referente ao cartão •••• ${card.last4}`, VALIDATION_LIMITS.MAX_NOTES_LEN),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface TransactionInput {
  type: TransactionType;
  description: string;
  amountCents: number;
  category: string;
  date: string;
  accountId: string;
  toAccountId: string;
  cardId: string;
  notes: string;
}

function accumulateBalanceImpact(
  tx: { type: TransactionType; amountCents: number; accountId: string; toAccountId: string; cardId: string },
  multiplier: 1 | -1,
  accountDeltas: Map<string, number>,
  cardUsedDeltas: Map<string, number>,
) {
  const amt = tx.amountCents * multiplier;
  if (tx.type === 'income' && tx.accountId) {
    accountDeltas.set(tx.accountId, (accountDeltas.get(tx.accountId) ?? 0) + amt);
  } else if (tx.type === 'expense') {
    if (tx.cardId) {
      cardUsedDeltas.set(tx.cardId, (cardUsedDeltas.get(tx.cardId) ?? 0) + amt);
    } else if (tx.accountId) {
      accountDeltas.set(tx.accountId, (accountDeltas.get(tx.accountId) ?? 0) - amt);
    }
  } else if (tx.type === 'transfer') {
    if (tx.accountId) {
      accountDeltas.set(tx.accountId, (accountDeltas.get(tx.accountId) ?? 0) - amt);
    }
    if (tx.toAccountId) {
      accountDeltas.set(tx.toAccountId, (accountDeltas.get(tx.toAccountId) ?? 0) + amt);
    }
  }
}

export async function createTransaction(
  uid: string,
  input: TransactionInput,
  accounts: WalletAccount[],
  cards: WalletCard[],
): Promise<string> {
  const txRef = doc(collection(db, 'users', uid, 'transactions'));
  const path = `users/${uid}/transactions/${txRef.id}`;

  const cleanInput: TransactionInput = {
    ...input,
    description: sanitizeText(input.description, VALIDATION_LIMITS.MAX_DESC_LEN),
    amountCents: clampInt(input.amountCents, 1, VALIDATION_LIMITS.MAX_CENTS),
    category: sanitizeText(input.category, VALIDATION_LIMITS.MAX_CATEGORY_LEN),
    date: VALIDATION_LIMITS.DATE_REGEX.test(input.date) ? input.date : todayISO(),
    accountId: input.type === 'expense' && input.cardId ? '' : input.accountId,
    toAccountId: input.type === 'transfer' ? input.toAccountId : '',
    cardId: input.type === 'expense' && input.cardId ? input.cardId : '',
    notes: sanitizeText(input.notes, VALIDATION_LIMITS.MAX_NOTES_LEN),
  };

  try {
    const batch = writeBatch(db);
    batch.set(txRef, {
      ownerId: uid,
      ...cleanInput,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const accountDeltas = new Map<string, number>();
    const cardUsedDeltas = new Map<string, number>();
    accumulateBalanceImpact(cleanInput, 1, accountDeltas, cardUsedDeltas);

    const accountMap = new Map(accounts.map((a) => [a.id, a]));
    const cardMap = new Map(cards.map((c) => [c.id, c]));

    for (const [accId, delta] of accountDeltas.entries()) {
      const acc = accountMap.get(accId);
      if (acc && delta !== 0) {
        batch.update(doc(db, 'users', uid, 'accounts', accId), {
          balanceCents: clampInt(acc.balanceCents + delta, -VALIDATION_LIMITS.MAX_CENTS, VALIDATION_LIMITS.MAX_CENTS),
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const [cId, delta] of cardUsedDeltas.entries()) {
      const card = cardMap.get(cId);
      if (card && delta !== 0) {
        batch.update(doc(db, 'users', uid, 'cards', cId), {
          usedCents: clampInt(card.usedCents + delta, 0, VALIDATION_LIMITS.MAX_CENTS),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
    return txRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTransaction(
  uid: string,
  previousTx: WalletTransaction,
  input: TransactionInput,
  accounts: WalletAccount[],
  cards: WalletCard[],
): Promise<void> {
  const path = `users/${uid}/transactions/${previousTx.id}`;

  const cleanInput: TransactionInput = {
    ...input,
    description: sanitizeText(input.description, VALIDATION_LIMITS.MAX_DESC_LEN),
    amountCents: clampInt(input.amountCents, 1, VALIDATION_LIMITS.MAX_CENTS),
    category: sanitizeText(input.category, VALIDATION_LIMITS.MAX_CATEGORY_LEN),
    date: VALIDATION_LIMITS.DATE_REGEX.test(input.date) ? input.date : todayISO(),
    accountId: input.type === 'expense' && input.cardId ? '' : input.accountId,
    toAccountId: input.type === 'transfer' ? input.toAccountId : '',
    cardId: input.type === 'expense' && input.cardId ? input.cardId : '',
    notes: sanitizeText(input.notes, VALIDATION_LIMITS.MAX_NOTES_LEN),
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid, 'transactions', previousTx.id), {
      ...cleanInput,
      updatedAt: serverTimestamp(),
    });

    const accountDeltas = new Map<string, number>();
    const cardUsedDeltas = new Map<string, number>();
    accumulateBalanceImpact(previousTx, -1, accountDeltas, cardUsedDeltas);
    accumulateBalanceImpact(cleanInput, 1, accountDeltas, cardUsedDeltas);

    const accountMap = new Map(accounts.map((a) => [a.id, a]));
    const cardMap = new Map(cards.map((c) => [c.id, c]));

    for (const [accId, delta] of accountDeltas.entries()) {
      const acc = accountMap.get(accId);
      if (acc && delta !== 0) {
        batch.update(doc(db, 'users', uid, 'accounts', accId), {
          balanceCents: clampInt(acc.balanceCents + delta, -VALIDATION_LIMITS.MAX_CENTS, VALIDATION_LIMITS.MAX_CENTS),
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const [cId, delta] of cardUsedDeltas.entries()) {
      const card = cardMap.get(cId);
      if (card && delta !== 0) {
        batch.update(doc(db, 'users', uid, 'cards', cId), {
          usedCents: clampInt(card.usedCents + delta, 0, VALIDATION_LIMITS.MAX_CENTS),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTransaction(
  uid: string,
  tx: WalletTransaction,
  accounts: WalletAccount[],
  cards: WalletCard[],
): Promise<void> {
  const path = `users/${uid}/transactions/${tx.id}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'users', uid, 'transactions', tx.id));

    const accountDeltas = new Map<string, number>();
    const cardUsedDeltas = new Map<string, number>();
    accumulateBalanceImpact(tx, -1, accountDeltas, cardUsedDeltas);

    const accountMap = new Map(accounts.map((a) => [a.id, a]));
    const cardMap = new Map(cards.map((c) => [c.id, c]));

    for (const [accId, delta] of accountDeltas.entries()) {
      const acc = accountMap.get(accId);
      if (acc && delta !== 0) {
        batch.update(doc(db, 'users', uid, 'accounts', accId), {
          balanceCents: clampInt(acc.balanceCents + delta, -VALIDATION_LIMITS.MAX_CENTS, VALIDATION_LIMITS.MAX_CENTS),
          updatedAt: serverTimestamp(),
        });
      }
    }

    for (const [cId, delta] of cardUsedDeltas.entries()) {
      const card = cardMap.get(cId);
      if (card && delta !== 0) {
        batch.update(doc(db, 'users', uid, 'cards', cId), {
          usedCents: clampInt(card.usedCents + delta, 0, VALIDATION_LIMITS.MAX_CENTS),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface GoalInput {
  name: string;
  targetCents: number;
  currentCents?: number;
  deadline: string;
}

export async function createGoal(uid: string, input: GoalInput): Promise<string> {
  const ref = doc(collection(db, 'users', uid, 'goals'));
  const path = `users/${uid}/goals/${ref.id}`;
  try {
    await setDoc(ref, {
      ownerId: uid,
      name: sanitizeText(input.name, VALIDATION_LIMITS.MAX_NAME_LEN),
      targetCents: clampInt(input.targetCents, 1, VALIDATION_LIMITS.MAX_CENTS),
      currentCents: clampInt(input.currentCents ?? 0, 0, VALIDATION_LIMITS.MAX_CENTS),
      deadline: VALIDATION_LIMITS.DATE_REGEX.test(input.deadline) ? input.deadline : '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateGoal(uid: string, goalId: string, input: GoalInput): Promise<void> {
  const path = `users/${uid}/goals/${goalId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'goals', goalId), {
      name: sanitizeText(input.name, VALIDATION_LIMITS.MAX_NAME_LEN),
      targetCents: clampInt(input.targetCents, 1, VALIDATION_LIMITS.MAX_CENTS),
      deadline: VALIDATION_LIMITS.DATE_REGEX.test(input.deadline) ? input.deadline : '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGoal(uid: string, goalId: string): Promise<void> {
  const path = `users/${uid}/goals/${goalId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'goals', goalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function moveGoalFunds(
  uid: string,
  goal: WalletGoal,
  account: WalletAccount | null,
  amountCents: number,
  direction: 'deposit' | 'withdraw',
): Promise<void> {
  const cleanAmount = clampInt(amountCents, 1, VALIDATION_LIMITS.MAX_CENTS);
  const path = `users/${uid}/goals/${goal.id}`;
  try {
    const batch = writeBatch(db);
    const nextGoalCurrent =
      direction === 'deposit'
        ? clampInt(goal.currentCents + cleanAmount, 0, VALIDATION_LIMITS.MAX_CENTS)
        : Math.max(0, goal.currentCents - cleanAmount);

    batch.update(doc(db, 'users', uid, 'goals', goal.id), {
      currentCents: nextGoalCurrent,
      updatedAt: serverTimestamp(),
    });

    if (account) {
      const accountDelta = direction === 'deposit' ? -cleanAmount : cleanAmount;
      batch.update(doc(db, 'users', uid, 'accounts', account.id), {
        balanceCents: clampInt(account.balanceCents + accountDelta, -VALIDATION_LIMITS.MAX_CENTS, VALIDATION_LIMITS.MAX_CENTS),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedDemoWallet(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    const batch = writeBatch(db);

    const accCheckingRef = doc(collection(db, 'users', uid, 'accounts'));
    const accInvestRef = doc(collection(db, 'users', uid, 'accounts'));
    const cardBlackRef = doc(collection(db, 'users', uid, 'cards'));
    const cardDailyRef = doc(collection(db, 'users', uid, 'cards'));

    batch.set(accCheckingRef, {
      ownerId: uid,
      name: 'Conta Principal',
      institution: 'Nubank',
      type: 'checking' as AccountType,
      balanceCents: 684520,
      accent: 'emerald' as AccountAccent,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(accInvestRef, {
      ownerId: uid,
      name: 'Reserva Liquidez',
      institution: 'BTG Pactual',
      type: 'investment' as AccountType,
      balanceCents: 2450000,
      accent: 'slate' as AccountAccent,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(cardBlackRef, {
      ownerId: uid,
      name: 'Ultravioleta',
      brand: 'mastercard' as CardBrand,
      mode: 'credit' as CardMode,
      last4: '4821',
      limitCents: 1500000,
      usedCents: 234890,
      closingDay: 5,
      dueDay: 12,
      linkedAccountId: accCheckingRef.id,
      theme: 'obsidian' as CardTheme,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(cardDailyRef, {
      ownerId: uid,
      name: 'Cartão Internacional',
      brand: 'visa' as CardBrand,
      mode: 'credit' as CardMode,
      last4: '9014',
      limitCents: 600000,
      usedCents: 64200,
      closingDay: 18,
      dueDay: 25,
      linkedAccountId: accCheckingRef.id,
      theme: 'emerald' as CardTheme,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const today = todayISO();
    const curMonth = today.slice(0, 7);
    const prevMonth = shiftMonthISO(curMonth, -1);

    const sampleTransactions: Array<Omit<TransactionInput, 'notes'> & { notes: string }> = [
      {
        type: 'income',
        description: 'Salário mensal',
        amountCents: 890000,
        category: 'Salário',
        date: `${curMonth}-05`,
        accountId: accCheckingRef.id,
        toAccountId: '',
        cardId: '',
        notes: 'Depósito referente à folha mensal',
      },
      {
        type: 'expense',
        description: 'Supermercado Pão de Açúcar',
        amountCents: 64890,
        category: 'Alimentação',
        date: today,
        accountId: '',
        toAccountId: '',
        cardId: cardBlackRef.id,
        notes: 'Compras da semana',
      },
      {
        type: 'expense',
        description: 'Aluguel e condomínio',
        amountCents: 245000,
        category: 'Moradia',
        date: `${curMonth}-08`,
        accountId: accCheckingRef.id,
        toAccountId: '',
        cardId: '',
        notes: 'Pagamento via Pix automático',
      },
      {
        type: 'transfer',
        description: 'Aporte mensal em liquidez',
        amountCents: 150000,
        category: 'Aporte em reserva',
        date: `${prevMonth}-20`,
        accountId: accCheckingRef.id,
        toAccountId: accInvestRef.id,
        cardId: '',
        notes: 'Transferência programada para CDI',
      },
    ];

    for (const tx of sampleTransactions) {
      const txRef = doc(collection(db, 'users', uid, 'transactions'));
      batch.set(txRef, {
        ownerId: uid,
        ...tx,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const goalRef = doc(collection(db, 'users', uid, 'goals'));
    batch.set(goalRef, {
      ownerId: uid,
      name: 'Reserva de Emergência (6 meses)',
      targetCents: 3600000,
      currentCents: 2450000,
      deadline: `${today.slice(0, 4)}-12-31`,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', uid), {
      seededDemo: true,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
