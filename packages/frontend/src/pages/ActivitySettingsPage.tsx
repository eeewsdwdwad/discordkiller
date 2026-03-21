import { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { SetActivityModal } from '../components/activity/SetActivityModal';
import { SpotifyConnection } from '../components/activity/SpotifyConnection';
import { ActivityHistory } from '../components/activity/ActivityHistory';
import { UserActivity } from '../components/activity/UserActivity';
import { useAuthStore } from '../stores/authStore';
import { api } from '../lib/api';

export function ActivitySettingsPage() {
  const [showSetActivity, setShowSetActivity] = useState(false);
  const [currentActivity, setCurrentActivity] = useState<any>(null);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (user) {
      loadCurrentActivity();
    }
  }, [user]);

  const loadCurrentActivity = async () => {
    if (!user) return;
    try {
      const response = await api.get(`/users/${user.id}/activity`);
      setCurrentActivity(response.data);
    } catch (error) {
      console.error('Failed to load activity:', error);
    }
  };

  const handleClearActivity = async () => {
    try {
      await api.delete('/activities');
      setCurrentActivity(null);
    } catch (error) {
      console.error('Failed to clear activity:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-2">Activity Status</h1>
        <p className="text-gray-400">Manage your rich presence and activity status</p>
      </div>

      {/* Current Activity */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">Current Activity</h2>

        {currentActivity ? (
          <div className="space-y-4">
            <UserActivity userId={user.id} />
            <div className="flex gap-3">
              <button
                onClick={() => setShowSetActivity(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Change Activity
              </button>
              <button
                onClick={handleClearActivity}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Clear Activity
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 mb-4">No activity set</p>
            <button
              onClick={() => setShowSetActivity(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Set Activity
            </button>
          </div>
        )}
      </div>

      {/* Spotify Connection */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">Connections</h2>
        <SpotifyConnection onConnect={loadCurrentActivity} />
      </div>

      {/* Activity History */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Activity History</h2>
        <ActivityHistory />
      </div>

      {/* Set Activity Modal */}
      {showSetActivity && (
        <SetActivityModal
          onClose={() => setShowSetActivity(false)}
          onSuccess={() => {
            loadCurrentActivity();
            setShowSetActivity(false);
          }}
        />
      )}
    </div>
  );
}
