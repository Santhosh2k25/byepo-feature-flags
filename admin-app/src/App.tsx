import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import FlagsPage from './pages/FlagsPage';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  if (isAuthenticated) return <FlagsPage />;

  return (
    <AuthPage
      mode={authMode}
      onSwitch={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
