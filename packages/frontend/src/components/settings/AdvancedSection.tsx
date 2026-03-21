import { useState, useEffect } from 'react';
import { Button } from '../index';

export function AdvancedSection() {
  const [developerMode, setDeveloperMode] = useState(false);
  const [hardwareAcceleration, setHardwareAcceleration] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const savedDevMode = localStorage.getItem('developerMode') === 'true';
    const savedHwAccel = localStorage.getItem('hardwareAcceleration') !== 'false';
    setDeveloperMode(savedDevMode);
    setHardwareAcceleration(savedHwAccel);
  }, []);

  const handleSave = () => {
    localStorage.setItem('developerMode', String(developerMode));
    localStorage.setItem('hardwareAcceleration', String(hardwareAcceleration));
    setMessage({ type: 'success', text: 'Advanced settings saved!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleClearCache = () => {
    try {
      // Clear localStorage except auth tokens
      const accessToken = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      localStorage.clear();
      if (accessToken) localStorage.setItem('accessToken', accessToken);
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken);

      // Clear sessionStorage
      sessionStorage.clear();

      setMessage({ type: 'success', text: 'Cache cleared successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to clear cache' });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Advanced</h2>
        <p className="text-text-secondary">Advanced settings for power users</p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-md ${
            message.type === 'success'
              ? 'bg-green-500/10 border border-green-500 text-green-500'
              : 'bg-error-500/10 border border-error-500 text-error-500'
          }`}
          role="alert"
        >
          {message.text}
        </div>
      )}

      {/* Developer Mode */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Developer Settings</h3>
        <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
          <div className="flex-1">
            <p className="text-text-primary font-medium">Developer Mode</p>
            <p className="text-sm text-text-secondary">
              Enable developer features like copying IDs and viewing debug info
            </p>
          </div>
          <input
            type="checkbox"
            checked={developerMode}
            onChange={(e) => setDeveloperMode(e.target.checked)}
            className="w-5 h-5 text-primary-600 rounded"
          />
        </label>
      </div>

      {/* Performance */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Performance</h3>
        <label className="flex items-center justify-between p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
          <div className="flex-1">
            <p className="text-text-primary font-medium">Hardware Acceleration</p>
            <p className="text-sm text-text-secondary">
              Use GPU to improve performance (requires restart)
            </p>
          </div>
          <input
            type="checkbox"
            checked={hardwareAcceleration}
            onChange={(e) => setHardwareAcceleration(e.target.checked)}
            className="w-5 h-5 text-primary-600 rounded"
          />
        </label>
      </div>

      {/* Cache Management */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Cache Management</h3>
        <div className="space-y-4">
          <p className="text-text-secondary text-sm">
            Clear cached data to free up space and resolve potential issues. This won't log you out.
          </p>
          <Button variant="danger" onClick={handleClearCache}>
            Clear Cache
          </Button>
        </div>
      </div>

      {/* Debug Information */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Debug Information</h3>
        <div className="space-y-2 text-sm font-mono">
          <div className="flex justify-between p-2 bg-background-tertiary rounded">
            <span className="text-text-secondary">Version:</span>
            <span className="text-text-primary">1.0.0</span>
          </div>
          <div className="flex justify-between p-2 bg-background-tertiary rounded">
            <span className="text-text-secondary">Build:</span>
            <span className="text-text-primary">{import.meta.env.MODE}</span>
          </div>
          <div className="flex justify-between p-2 bg-background-tertiary rounded">
            <span className="text-text-secondary">API URL:</span>
            <span className="text-text-primary">{import.meta.env.VITE_API_URL || '/api'}</span>
          </div>
          <div className="flex justify-between p-2 bg-background-tertiary rounded">
            <span className="text-text-secondary">User Agent:</span>
            <span className="text-text-primary truncate max-w-xs">{navigator.userAgent}</span>
          </div>
        </div>
      </div>

      <Button onClick={handleSave}>Save Changes</Button>
    </div>
  );
}
