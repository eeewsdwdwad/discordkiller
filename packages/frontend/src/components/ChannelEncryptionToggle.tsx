import { useState } from 'react';
import { Shield, ShieldOff } from 'lucide-react';
import { useChannelStore } from '../stores/channelStore';

interface ChannelEncryptionToggleProps {
  channelId: string;
  e2eEnabled: boolean;
}

export function ChannelEncryptionToggle({ channelId, e2eEnabled }: ChannelEncryptionToggleProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const { updateChannelE2E } = useChannelStore();

  const handleToggle = async () => {
    if (isUpdating) return;

    const confirmMessage = e2eEnabled
      ? 'Disable end-to-end encryption for this channel? Messages will no longer be encrypted.'
      : 'Enable end-to-end encryption for this channel? All future messages will be encrypted.';

    if (!confirm(confirmMessage)) return;

    setIsUpdating(true);
    try {
      await updateChannelE2E(channelId, !e2eEnabled);
    } catch (error) {
      console.error('Failed to update channel encryption:', error);
      alert('Failed to update encryption settings');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isUpdating}
      className={`flex items-center gap-2 px-3 py-2 rounded transition-colors ${
        e2eEnabled
          ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
          : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
      } disabled:opacity-50`}
      title={e2eEnabled ? 'E2E Encryption Enabled' : 'E2E Encryption Disabled'}
    >
      {e2eEnabled ? (
        <>
          <Shield className="w-4 h-4" />
          <span className="text-sm">E2E Enabled</span>
        </>
      ) : (
        <>
          <ShieldOff className="w-4 h-4" />
          <span className="text-sm">E2E Disabled</span>
        </>
      )}
    </button>
  );
}
