import { useState, useEffect } from 'react';
import { useServerStore } from '../stores/serverStore';
import { Modal, Input, Button } from '../components';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
}

export function InviteModal({ isOpen, onClose, serverId }: InviteModalProps) {
  const { createInvite, currentServer } = useServerStore();
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [useVanity, setUseVanity] = useState(false);

  useEffect(() => {
    if (isOpen && currentServer?.vanityUrl) {
      setUseVanity(true);
    }
  }, [isOpen, currentServer]);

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
    const inviteUrl = useVanity && currentServer?.vanityUrl
      ? `${window.location.origin}/invite/${currentServer.vanityUrl}`
      : `${window.location.origin}/invite/${inviteCode}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getInviteUrl = () => {
    if (useVanity && currentServer?.vanityUrl) {
      return `${window.location.origin}/invite/${currentServer.vanityUrl}`;
    }
    return `${window.location.origin}/invite/${inviteCode}`;
  };

  const handleClose = () => {
    setInviteCode('');
    setError('');
    setCopied(false);
    setUseVanity(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Invite Friends">
      <div className="space-y-4">
        <p className="text-gray-300 text-sm">
          Share this invite link with friends to let them join your server.
        </p>

        {currentServer?.vanityUrl && (
          <div className="p-3 bg-purple-500/10 border border-purple-500 rounded-lg">
            <p className="text-sm text-purple-400 font-semibold mb-2">✨ Vanity URL Available</p>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="useVanity"
                checked={useVanity}
                onChange={(e) => setUseVanity(e.target.checked)}
                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-500 focus:ring-purple-500"
              />
              <label htmlFor="useVanity" className="text-sm text-gray-300">
                Use vanity URL: {currentServer.vanityUrl}
              </label>
            </div>
          </div>
        )}

        {(inviteCode || (useVanity && currentServer?.vanityUrl)) ? (
          <div className="space-y-3">
            <Input
              label="Invite Link"
              value={getInviteUrl()}
              readOnly
              fullWidth
            />
            <div className="flex gap-2">
              <Button onClick={handleCopy} fullWidth>
                {copied ? 'Copied!' : 'Copy Link'}
              </Button>
              {!useVanity && (
                <Button variant="secondary" onClick={handleGenerate}>
                  New Link
                </Button>
              )}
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
