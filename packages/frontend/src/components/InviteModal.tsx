import { useState } from 'react';
import { useServerStore } from '../stores/serverStore';
import { Modal, Input, Button } from '../components';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
}

export function InviteModal({ isOpen, onClose, serverId }: InviteModalProps) {
  const { createInvite } = useServerStore();
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setError('');
    setIsLoading(true);
    setCopied(false);

    try {
      const invite = await createInvite(serverId, {});
      setInviteCode(invite.code);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create invite');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    const inviteUrl = `${window.location.origin}/invite/${inviteCode}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setInviteCode('');
    setError('');
    setCopied(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Invite Friends">
      <div className="space-y-4">
        <p className="text-gray-300 text-sm">
          Share this invite link with friends to let them join your server.
        </p>

        {inviteCode ? (
          <div className="space-y-3">
            <Input
              label="Invite Link"
              value={`${window.location.origin}/invite/${inviteCode}`}
              readOnly
              fullWidth
            />
            <div className="flex gap-2">
              <Button onClick={handleCopy} fullWidth>
                {copied ? 'Copied!' : 'Copy Link'}
              </Button>
              <Button variant="secondary" onClick={handleGenerate}>
                New Link
              </Button>
            </div>
          </div>
        ) : (
          <Button onClick={handleGenerate} disabled={isLoading} fullWidth>
            {isLoading ? 'Generating...' : 'Generate Invite Link'}
          </Button>
        )}

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm">
            {error}
          </div>
        )}
      </div>
    </Modal>
  );
}
