import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { ChatPage } from './pages/ChatPage';
import { ProfilesPage } from './pages/ProfilesPage';
import { ProfileDetailPage } from './pages/ProfileDetailPage';

function App() {
  const { user, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background-primary">
        <div className="text-2xl font-bold text-primary-500">Loading NEXUS...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <RegisterPage />}
      />
      <Route
        path="/profiles"
        element={user ? <ProfilesPage /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/profiles/:id"
        element={user ? <ProfileDetailPage /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/*"
        element={user ? <ChatPage /> : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default App;
