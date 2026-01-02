import { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Header from './components/Header';
import EventList from './components/EventList';

function AppContent() {
  const { user, loading, refreshAuth } = useAuth();

  useEffect(() => {
    // Handle OIDC callback - check if we're coming back from auth
    const urlParams = new URLSearchParams(window.location.search);
    const authSuccess = urlParams.get('auth');
    
    if (authSuccess === 'success') {
      // Backend redirected here after successful auth
      // Clear URL params and refresh auth state
      window.history.replaceState({}, document.title, window.location.pathname);
      refreshAuth();
    }
  }, [refreshAuth]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8">
        <EventList />
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

