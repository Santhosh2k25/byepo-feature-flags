import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import CheckPage from './pages/CheckPage';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  if (isAuthenticated) return <CheckPage />;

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
