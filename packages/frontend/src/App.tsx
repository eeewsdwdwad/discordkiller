import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { useNotifications } from './hooks/useNotifications';
import { useOffline } from './hooks/useOffline';
import { QuickSwitcher } from './components/QuickSwitcher';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SkipLinks } from './components/SkipLinks';
import { AriaAnnouncer } from './components/AriaAnnouncer';
import { UserProfileModal } from './components/UserProfileModal';
import { ToastContainer } from './components/Toast';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { ChatPage } from './pages/ChatPage';
import { ProfilesPage } from './pages/ProfilesPage';
import { ProfileDetailPage } from './pages/ProfileDetailPage';
import { ServerDiscoveryPage } from './pages/ServerDiscoveryPage';
import FriendsPage from './pages/FriendsPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import SubscriptionPage from './pages/SubscriptionPage';
import SubscriptionSuccessPage from './pages/SubscriptionSuccessPage';
import DMsPage from './pages/dms/DMsPage';
import { TwoFactorSettingsPage } from './pages/TwoFactorSettingsPage';
import TemplatesPage from './pages/templates/TemplatesPage';
import TemplateDetailPage from './pages/templates/TemplateDetailPage';
import { UserSettingsPage } from './pages/UserSettingsPage';

function App() {
  const { user, isLoading, checkAuth } = useAuthStore();

  useNotifications();
  useOffline();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return (
      <div
        className="flex h-screen items-center justify-center bg-background-primary"
        role="status"
        aria-live="polite"
        aria-label="Loading application"
      >
        <div className="text-2xl font-bold text-primary-500">Loading NEXUS...</div>
      </div>
    );
  }

  return (
    <>
      <SkipLinks />
      <AriaAnnouncer />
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
          path="/subscription"
          element={user ? <SubscriptionPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/subscription/success"
          element={user ? <SubscriptionSuccessPage /> : <Navigate to="/login" replace />}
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
          path="/discovery"
          element={user ? <ServerDiscoveryPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/friends"
          element={user ? <FriendsPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/dms/:userId?"
          element={user ? <DMsPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/settings/security"
          element={user ? <TwoFactorSettingsPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/settings"
          element={user ? <UserSettingsPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/servers/:serverId/events"
          element={user ? <EventsPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/events/:eventId"
          element={user ? <EventDetailPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/templates"
          element={user ? <TemplatesPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/templates/:id"
          element={user ? <TemplateDetailPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/*"
          element={user ? <ChatPage /> : <Navigate to="/login" replace />}
        />
      </Routes>

      {/* Global Quick Switcher - Available when authenticated */}
      {user && <QuickSwitcher />}

      {/* Offline Indicator - Shows connection status */}
      {user && <OfflineIndicator />}

      {/* User Profile Modal - Available when authenticated */}
      {user && <UserProfileModal />}

      {/* Toast Notifications - Global */}
      <ToastContainer />
    </>
  );
}

export default App;
