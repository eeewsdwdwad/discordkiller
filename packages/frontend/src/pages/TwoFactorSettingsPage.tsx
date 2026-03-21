import { useState, useEffect } from 'react';
import api from '../lib/api';
import { TwoFactorSetup } from '../components/TwoFactorSetup';
import { SettingsPageSkeleton } from '../components/SkeletonLoader';

export function TwoFactorSettingsPage() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);
  const [showDisable, setShowDisable] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const response = await api.get('/2fa/status');
      setEnabled(response.data.enabled);
    } catch (err) {
      console.error('Failed to fetch 2FA status:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await api.post('/2fa/disable', { password });
      setEnabled(false);
      setShowDisable(false);
      setPassword('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to disable 2FA');
    }
  };

  const handleRegenerateBackupCodes = async () => {
    setError('');

    try {
      const response = await api.post('/2fa/backup-codes');
      setBackupCodes(response.data.backupCodes);
      setShowBackupCodes(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to generate backup codes');
    }
  };

  const handleDownloadBackupCodes = () => {
    const content = backupCodes.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexus-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary text-text-primary flex items-center justify-center">
        <SettingsPageSkeleton />
      </div>
    );
  }

  if (showSetup) {
    return (
      <div className="min-h-screen bg-background-primary text-text-primary flex items-center justify-center p-4">
        <TwoFactorSetup
          onComplete={() => {
            setShowSetup(false);
            setEnabled(true);
          }}
          onCancel={() => setShowSetup(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary text-text-primary p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Two-Factor Authentication</h1>

        {error && (
          <div className="bg-error-500/10 border border-error-500 text-error-500 rounded p-4 mb-6">
            {error}
          </div>
        )}

        <div className="bg-background-secondary rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold mb-2">Status</h2>
              <p className="text-gray-400">
                Two-factor authentication is currently{' '}
                <span className={enabled ? 'text-green-400' : 'text-red-400'}>
                  {enabled ? 'enabled' : 'disabled'}
                </span>
              </p>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              enabled ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {enabled ? '✓' : '✗'}
            </div>
          </div>

          {!enabled ? (
            <button
              onClick={() => setShowSetup(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition"
            >
              Enable Two-Factor Authentication
            </button>
          ) : (
            <div className="space-y-3">
              <button
                onClick={handleRegenerateBackupCodes}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded transition"
              >
                Generate New Backup Codes
              </button>
              <button
                onClick={() => setShowDisable(true)}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded transition"
              >
                Disable Two-Factor Authentication
              </button>
            </div>
          )}
        </div>

        {showBackupCodes && backupCodes.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">New Backup Codes</h2>
            <p className="text-gray-400 mb-4">
              Save these backup codes in a safe place. Each code can only be used once.
            </p>

            <div className="bg-gray-700 p-4 rounded mb-4">
              <div className="grid grid-cols-2 gap-2">
                {backupCodes.map((code, index) => (
                  <code key={index} className="text-sm font-mono bg-gray-800 p-2 rounded">
                    {code}
                  </code>
                ))}
              </div>
            </div>

            <button
              onClick={handleDownloadBackupCodes}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition"
            >
              Download Backup Codes
            </button>
          </div>
        )}

        {showDisable && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Disable Two-Factor Authentication</h2>
            <p className="text-gray-400 mb-4">
              Enter your password to confirm disabling 2FA.
            </p>

            <form onSubmit={handleDisable}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 mb-4"
                required
              />

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded transition"
                >
                  Disable 2FA
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDisable(false);
                    setPassword('');
                    setError('');
                  }}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">About Two-Factor Authentication</h2>
          <div className="space-y-3 text-gray-400 text-sm">
            <p>
              Two-factor authentication adds an extra layer of security to your account by requiring a second form of verification in addition to your password.
            </p>
            <p>
              <strong className="text-white">Supported Apps:</strong> Google Authenticator, Authy, Microsoft Authenticator, 1Password, Bitwarden, and other TOTP-compatible apps.
            </p>
            <p>
              <strong className="text-white">Backup Codes:</strong> Save your backup codes in a secure location. You can use them to access your account if you lose access to your authenticator app.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
