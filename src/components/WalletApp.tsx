import { useEffect, useMemo, useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  PiggyBank,
  Plus,
  UserRound,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { currentMonthISO, formatCents, formatMonthLabel, shiftMonthISO } from '../lib/format';
import {
  createAccount,
  createCard,
  createGoal,
  createTransaction,
  deleteAccount,
  deleteCard,
  deleteGoal,
  deleteTransaction,
  ensureUserProfile,
  moveGoalFunds,
  payCardInvoice,
  seedDemoWallet,
  updateAccount,
  updateCard,
  updateGoal,
  updateTransaction,
  updateUserPreferences,
} from '../services/walletService';
import type {
  CurrencyCode,
  UserProfile,
  WalletAccount,
  WalletCard,
  WalletGoal,
  WalletTransaction,
  WalletView,
} from '../types/wallet';
import { AccountModal } from './AccountModal';
import { BrandMark } from './BrandMark';
import { CardModal } from './CardModal';
import { GoalModal, GoalMoveModal } from './GoalModal';
import { Modal } from './Modal';
import { PayInvoiceModal } from './PayInvoiceModal';
import { TransactionModal } from './TransactionModal';
import { AccountsCardsView } from './views/AccountsCardsView';
import { GoalsView } from './views/GoalsView';
import { OverviewView } from './views/OverviewView';
import { TransactionsView } from './views/TransactionsView';

interface WalletAppProps {
  user: User;
}

const NAV_ITEMS: { id: WalletView; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Visão geral', shortLabel: 'Início', icon: LayoutDashboard },
  { id: 'accounts', label: 'Contas e cartões', shortLabel: 'Contas', icon: CreditCard },
  { id: 'transactions', label: 'Lançamentos', shortLabel: 'Extrato', icon: ListOrdered },
  { id: 'goals', label: 'Metas', shortLabel: 'Metas', icon: PiggyBank },
];

export function WalletApp({ user }: WalletAppProps) {
  const [view, setView] = useState<WalletView>('overview');
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthISO());
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [accounts, setAccounts] = useState<WalletAccount[]>([]);
  const [cards, setCards] = useState<WalletCard[]>([]);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [goals, setGoals] = useState<WalletGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  // Modal state
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<WalletAccount | null>(null);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<WalletCard | null>(null);
  const [payingCard, setPayingCard] = useState<WalletCard | null>(null);
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<WalletTransaction | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<WalletGoal | null>(null);
  const [movingGoal, setMovingGoal] = useState<{ goal: WalletGoal; direction: 'deposit' | 'withdraw' } | null>(null);
  const [mobileAccountSheetOpen, setMobileAccountSheetOpen] = useState(false);

  if (asyncError) {
    throw asyncError;
  }

  useEffect(() => {
    let active = true;
    let unsubAccounts: (() => void) | undefined;
    let unsubCards: (() => void) | undefined;
    let unsubTransactions: (() => void) | undefined;
    let unsubGoals: (() => void) | undefined;

    async function init() {
      try {
        const userProfile = await ensureUserProfile(user);
        if (!active) return;
        setProfile(userProfile);

        const uid = user.uid;
        let resolvedParts = 0;
        const markResolved = () => {
          resolvedParts += 1;
          if (resolvedParts >= 4 && active) {
            setLoading(false);
          }
        };

        const reportSnapshotError = (err: unknown, path: string) => {
          try {
            handleFirestoreError(err, OperationType.LIST, path);
          } catch (wrapped) {
            if (active) setAsyncError(wrapped as Error);
          }
        };

        unsubAccounts = onSnapshot(
          query(collection(db, 'users', uid, 'accounts'), where('ownerId', '==', uid), limit(50)),
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WalletAccount, 'id'>) }));
            list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
            setAccounts(list);
            markResolved();
          },
          (err) => reportSnapshotError(err, `users/${uid}/accounts`),
        );

        unsubCards = onSnapshot(
          query(collection(db, 'users', uid, 'cards'), where('ownerId', '==', uid), limit(30)),
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WalletCard, 'id'>) }));
            list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
            setCards(list);
            markResolved();
          },
          (err) => reportSnapshotError(err, `users/${uid}/cards`),
        );

        unsubTransactions = onSnapshot(
          query(collection(db, 'users', uid, 'transactions'), where('ownerId', '==', uid), limit(250)),
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WalletTransaction, 'id'>) }));
            list.sort((a, b) => {
              if (a.date !== b.date) return b.date.localeCompare(a.date);
              const aSec = a.createdAt?.seconds ?? 0;
              const bSec = a.createdAt?.seconds ?? 0;
              return bSec - aSec;
            });
            setTransactions(list);
            markResolved();
          },
          (err) => reportSnapshotError(err, `users/${uid}/transactions`),
        );

        unsubGoals = onSnapshot(
          query(collection(db, 'users', uid, 'goals'), where('ownerId', '==', uid), limit(30)),
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WalletGoal, 'id'>) }));
            list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
            setGoals(list);
            markResolved();
          },
          (err) => reportSnapshotError(err, `users/${uid}/goals`),
        );
      } catch (err) {
        if (active) setAsyncError(err as Error);
      }
    }

    void init();

    return () => {
      active = false;
      unsubAccounts?.();
      unsubCards?.();
      unsubTransactions?.();
      unsubGoals?.();
    };
  }, [user]);

  const currency: CurrencyCode = profile?.currency ?? 'BRL';
  const holderName = profile?.displayName ?? user.displayName ?? 'Titular';

  const totalNetCents = useMemo(
    () => accounts.reduce((sum, a) => sum + a.balanceCents, 0),
    [accounts],
  );

  async function handleCurrencyChange(nextCurrency: CurrencyCode) {
    if (!profile) return;
    setProfile({ ...profile, currency: nextCurrency });
    await updateUserPreferences(user.uid, profile.displayName, nextCurrency);
  }

  async function handleSeedDemo() {
    setSeeding(true);
    try {
      await seedDemoWallet(user.uid);
      if (profile) {
        setProfile({ ...profile, seededDemo: true });
      }
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-13 sm:h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => setView('overview')}
          className="whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] flex items-center"
        >
          <BrandMark size="sm" />
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`text-sm font-medium py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-slate-900 border-emerald-700'
                    : 'text-slate-500 border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => {
            setEditingTx(null);
            setTxModalOpen(true);
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nova transação</span>
        </button>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop Sidebar (240px) */}
        <aside className="hidden lg:flex w-60 shrink-0 border-r border-slate-200 bg-white flex-col justify-between p-5">
          <div className="space-y-6">
            <div>
              <p className="text-xs text-slate-500">Saldo consolidado</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {formatCents(totalNetCents, currency)}
              </p>
            </div>

            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-700' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <label htmlFor="currency-select" className="block text-xs text-slate-500">
                Moeda de exibição
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                className="w-full px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-emerald-700"
              >
                <option value="BRL">Real (R$)</option>
                <option value="USD">Dólar (US$)</option>
                <option value="EUR">Euro (€)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{holderName}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair da conta</span>
            </button>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-10 space-y-5 sm:space-y-6">
          {/* Context Toolbar: Page heading + Month switcher + Mobile profile/currency trigger */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {NAV_ITEMS.find((n) => n.id === view)?.label}
            </h1>

            <div className="flex items-center gap-2 ml-auto sm:ml-0">
              <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthISO(m, -1))}
                  aria-label="Mês anterior"
                  className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-l-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 sm:px-3 text-xs font-medium text-slate-800 min-w-[116px] sm:min-w-[136px] text-center whitespace-nowrap">
                  {formatMonthLabel(selectedMonth)}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMonth((m) => shiftMonthISO(m, 1))}
                  aria-label="Próximo mês"
                  className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMobileAccountSheetOpen(true)}
                aria-label="Preferências da conta e moeda"
                className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg cursor-pointer"
              >
                <UserRound className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-6" aria-busy="true" aria-label="Carregando carteira">
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-24 sm:h-28 animate-pulse" />
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl h-72 animate-pulse" />
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl h-72 animate-pulse" />
              </div>
            </div>
          ) : (
            <>
              {view === 'overview' && (
                <OverviewView
                  currency={currency}
                  selectedMonth={selectedMonth}
                  accounts={accounts}
                  cards={cards}
                  transactions={transactions}
                  goals={goals}
                  seededDemo={Boolean(profile?.seededDemo)}
                  seeding={seeding}
                  onSeedDemo={handleSeedDemo}
                  onNavigate={setView}
                  onOpenNewAccount={() => {
                    setEditingAccount(null);
                    setAccountModalOpen(true);
                  }}
                  onOpenNewTransaction={() => {
                    setEditingTx(null);
                    setTxModalOpen(true);
                  }}
                  onEditTransaction={(tx) => {
                    setEditingTx(tx);
                    setTxModalOpen(true);
                  }}
                  onPayCardInvoice={(card) => setPayingCard(card)}
                />
              )}

              {view === 'accounts' && (
                <AccountsCardsView
                  currency={currency}
                  holderName={holderName}
                  accounts={accounts}
                  cards={cards}
                  onAddAccount={() => {
                    setEditingAccount(null);
                    setAccountModalOpen(true);
                  }}
                  onEditAccount={(acc) => {
                    setEditingAccount(acc);
                    setAccountModalOpen(true);
                  }}
                  onAddCard={() => {
                    setEditingCard(null);
                    setCardModalOpen(true);
                  }}
                  onEditCard={(card) => {
                    setEditingCard(card);
                    setCardModalOpen(true);
                  }}
                  onPayInvoice={(card) => setPayingCard(card)}
                />
              )}

              {view === 'transactions' && (
                <TransactionsView
                  currency={currency}
                  selectedMonth={selectedMonth}
                  accounts={accounts}
                  cards={cards}
                  transactions={transactions}
                  onAddTransaction={() => {
                    setEditingTx(null);
                    setTxModalOpen(true);
                  }}
                  onEditTransaction={(tx) => {
                    setEditingTx(tx);
                    setTxModalOpen(true);
                  }}
                />
              )}

              {view === 'goals' && (
                <GoalsView
                  currency={currency}
                  goals={goals}
                  onAddGoal={() => {
                    setEditingGoal(null);
                    setGoalModalOpen(true);
                  }}
                  onEditGoal={(goal) => {
                    setEditingGoal(goal);
                    setGoalModalOpen(true);
                  }}
                  onMoveFunds={(goal, direction) => setMovingGoal({ goal, direction })}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation (56px + safe-area; total sticky mobile height <= 15% of viewport) */}
      <nav
        aria-label="Navegação móvel"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-14">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                  active ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Account & Currency Sheet */}
      <Modal
        open={mobileAccountSheetOpen}
        onClose={() => setMobileAccountSheetOpen(false)}
        title="Conta e preferências"
        subtitle={user.email ?? undefined}
      >
        <div className="space-y-5">
          <div>
            <p className="text-xs text-slate-500">Titular</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">{holderName}</p>
          </div>

          <div>
            <label htmlFor="mobile-currency-select" className="block text-xs font-medium text-slate-700 mb-1.5">
              Moeda de exibição
            </label>
            <select
              id="mobile-currency-select"
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
              className="w-full min-h-[44px] px-3 py-2 text-base border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
            >
              <option value="BRL">Real (R$)</option>
              <option value="USD">Dólar (US$)</option>
              <option value="EUR">Euro (€)</option>
            </select>
          </div>

          <div className="pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair da conta</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Modals */}
      <AccountModal
        open={accountModalOpen}
        account={editingAccount}
        onClose={() => setAccountModalOpen(false)}
        onSave={async (data) => {
          if (editingAccount) {
            await updateAccount(user.uid, editingAccount.id, data);
          } else {
            await createAccount(user.uid, data);
          }
        }}
        onDelete={async (acc) => {
          await deleteAccount(user.uid, acc.id);
        }}
      />

      <CardModal
        open={cardModalOpen}
        card={editingCard}
        accounts={accounts}
        onClose={() => setCardModalOpen(false)}
        onSave={async (data) => {
          if (editingCard) {
            await updateCard(user.uid, editingCard.id, data);
          } else {
            await createCard(user.uid, data);
          }
        }}
        onDelete={async (card) => {
          await deleteCard(user.uid, card.id);
        }}
      />

      <PayInvoiceModal
        open={Boolean(payingCard)}
        card={payingCard}
        accounts={accounts}
        currency={currency}
        onClose={() => setPayingCard(null)}
        onConfirm={async (card, account, amountCents, date) => {
          await payCardInvoice(user.uid, card, account, amountCents, date);
        }}
      />

      <TransactionModal
        open={txModalOpen}
        transaction={editingTx}
        accounts={accounts}
        cards={cards}
        onClose={() => setTxModalOpen(false)}
        onSave={async (data) => {
          if (editingTx) {
            await updateTransaction(user.uid, editingTx, data, accounts, cards);
          } else {
            await createTransaction(user.uid, data, accounts, cards);
          }
        }}
        onDelete={async (tx) => {
          await deleteTransaction(user.uid, tx, accounts, cards);
        }}
      />

      <GoalModal
        open={goalModalOpen}
        goal={editingGoal}
        onClose={() => setGoalModalOpen(false)}
        onSave={async (data) => {
          if (editingGoal) {
            await updateGoal(user.uid, editingGoal.id, data);
          } else {
            await createGoal(user.uid, data);
          }
        }}
        onDelete={async (goal) => {
          await deleteGoal(user.uid, goal.id);
        }}
      />

      <GoalMoveModal
        open={Boolean(movingGoal)}
        goal={movingGoal?.goal ?? null}
        direction={movingGoal?.direction ?? 'deposit'}
        accounts={accounts}
        currency={currency}
        onClose={() => setMovingGoal(null)}
        onConfirm={async (goal, account, amountCents, direction) => {
          await moveGoalFunds(user.uid, goal, account, amountCents, direction);
        }}
      />
    </div>
  );
}
