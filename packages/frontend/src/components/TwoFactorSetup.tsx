import { useState } from 'react';
import { api } from '../lib/api';

interface TwoFactorSetupProps {
  onComplete: () => void;
  onCancel: () => void;
}

export function TwoFactorSetup({ onComplete, onCancel }: TwoFactorSetupProps) {
  const [step, setStep] = useState<'setup' | 'verify' | 'backup'>('setup');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSetup = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/2fa/setup');
      setQrCode(response.data.qrCode);
      setSecret(response.data.secret);
      setBackupCodes(response.data.backupCodes);
      setStep('verify');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to setup 2FA');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/2fa/enable', { token });
      setStep('backup');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid token');
    } finally {
      setLoading(false);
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

  if (step === 'setup') {
    return (
      <div className="bg-gray-800 rounded-lg p-6 max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-4">Enable Two-Factor Authentication</h2>
        <p className="text-gray-300 mb-6">
          Add an extra layer of security to your account by enabling 2FA.
        </p>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 rounded p-3 mb-4">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleSetup}
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-2 px-4 rounded transition"
          >
            {loading ? 'Setting up...' : 'Get Started'}
          </button>
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded transition"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (step === 'verify') {
    return (
      <div className="bg-gray-800 rounded-lg p-6 max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-4">Scan QR Code</h2>
        <p className="text-gray-300 mb-4">
          Scan this QR code with your authenticator app (Google Authenticator, Authy, 1Password, etc.)
        </p>

        <div className="bg-white p-4 rounded-lg mb-4">
          <img src={qrCode} alt="2FA QR Code" className="w-full" />
        </div>

        <div className="bg-gray-700 p-3 rounded mb-4">
          <p className="text-sm text-gray-400 mb-1">Manual entry code:</p>
          <code className="text-sm font-mono break-all">{secret}</code>
        </div>

        <form onSubmit={handleVerify}>
          <label className="block mb-2 text-sm font-medium">
            Enter 6-digit code from your app
          </label>
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 mb-4 text-center text-2xl tracking-widest"
            maxLength={6}
            required
          />

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 rounded p-3 mb-4 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || token.length !== 6}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-2 px-4 rounded transition"
          >
            {loading ? 'Verifying...' : 'Verify and Enable'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Save Backup Codes</h2>
      <p className="text-gray-300 mb-4">
        Save these backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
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

      <div className="bg-yellow-500/10 border border-yellow-500 text-yellow-500 rounded p-3 mb-4 text-sm">
        ⚠️ Each backup code can only be used once. Store them securely!
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleDownloadBackupCodes}
          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded transition"
        >
          Download Codes
        </button>
        <button
          onClick={onComplete}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition"
        >
          Done
        </button>
      </div>
    </div>
  );
}
