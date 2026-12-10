import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AuthView } from './components/AuthView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WalletApp } from './components/WalletApp';
import { auth } from './lib/firebase';

function AppRoot() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-sm font-medium text-slate-500">Carregando carteira...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthView />;
  }

  return <WalletApp user={user} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppRoot />
      <OfflineIndicator />
    </ErrorBoundary>
  );
}
