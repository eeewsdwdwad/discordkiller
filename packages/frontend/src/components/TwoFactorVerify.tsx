import { useState } from 'react';
import { api } from '../lib/api';

interface TwoFactorVerifyProps {
  userId: string;
  onSuccess: (data: any) => void;
  onCancel: () => void;
}

export function TwoFactorVerify({ userId, onSuccess, onCancel }: TwoFactorVerifyProps) {
  const [token, setToken] = useState('');
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = useBackupCode ? '/2fa/verify-backup' : '/2fa/verify';
      const response = await api.post(endpoint, {
        userId,
        [useBackupCode ? 'code' : 'token']: token,
      });

      onSuccess(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Two-Factor Authentication</h2>
      <p className="text-gray-300 mb-6">
        {useBackupCode
          ? 'Enter one of your backup codes'
          : 'Enter the 6-digit code from your authenticator app'}
      </p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={token}
          onChange={(e) => {
            const value = useBackupCode
              ? e.target.value.toUpperCase().replace(/[^A-F0-9]/g, '').slice(0, 8)
              : e.target.value.replace(/\D/g, '').slice(0, 6);
            setToken(value);
          }}
          placeholder={useBackupCode ? 'XXXXXXXX' : '000000'}
          className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 mb-4 text-center text-2xl tracking-widest"
          maxLength={useBackupCode ? 8 : 6}
          required
          autoFocus
        />

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 rounded p-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || (useBackupCode ? token.length !== 8 : token.length !== 6)}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-2 px-4 rounded transition mb-3"
        >
          {loading ? 'Verifying...' : 'Verify'}
        </button>

        <button
          type="button"
          onClick={() => {
            setUseBackupCode(!useBackupCode);
            setToken('');
            setError('');
          }}
          className="w-full text-blue-400 hover:text-blue-300 text-sm mb-2"
        >
          {useBackupCode ? 'Use authenticator code instead' : 'Use backup code instead'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="w-full text-gray-400 hover:text-gray-300 text-sm"
        >
          Cancel
        </button>
      </form>
    </div>
  );
}
