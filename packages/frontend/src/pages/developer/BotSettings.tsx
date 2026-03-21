import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, RefreshCw, Plus, Trash2 } from 'lucide-react';

interface Bot {
  id: string;
  name: string;
  description: string | null;
  avatar: string | null;
  publicKey: string;
  verified: boolean;
  createdAt: string;
}

interface Command {
  id: string;
  name: string;
  description: string;
  options: any;
}

export default function BotSettings() {
  const { botId } = useParams<{ botId: string }>();
  const navigate = useNavigate();
  const [bot, setBot] = useState<Bot | null>(null);
  const [commands, setCommands] = useState<Command[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(null);
  const [commandForm, setCommandForm] = useState({ name: '', description: '' });

  useEffect(() => {
    fetchBot();
    fetchCommands();
  }, [botId]);

  const fetchBot = async () => {
    try {
      const response = await fetch(`/api/bots/${botId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      const data = await response.json();
      setBot(data);
    } catch (error) {
      console.error('Failed to fetch bot:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCommands = async () => {
    try {
      const response = await fetch(`/api/bots/${botId}/commands`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      const data = await response.json();
      setCommands(data);
    } catch (error) {
      console.error('Failed to fetch commands:', error);
    }
  };

  const regenerateToken = async () => {
    if (!confirm('Are you sure? This will invalidate the current token!')) return;

    try {
      const response = await fetch(`/api/bots/${botId}/regenerate-token`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      const data = await response.json();
      setNewToken(data.token);
      setShowTokenModal(true);
    } catch (error) {
      console.error('Failed to regenerate token:', error);
    }
  };

  const addCommand = async () => {
    if (!commandForm.name || !commandForm.description) return;

    try {
      await fetch(`/api/bots/${botId}/commands`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({
          commands: [...commands, commandForm],
        }),
      });
      setCommandForm({ name: '', description: '' });
      fetchCommands();
    } catch (error) {
      console.error('Failed to add command:', error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (loading || !bot) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto p-8">
        <button
          onClick={() => navigate('/developer')}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
        >
          <ArrowLeft size={20} />
          Back to Portal
        </button>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h1 className="text-3xl font-bold mb-4">{bot.name}</h1>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Bot ID</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={bot.id}
                  readOnly
                  className="flex-1 bg-gray-700 rounded px-3 py-2 font-mono text-sm"
                />
                <button
                  onClick={() => copyToClipboard(bot.id)}
                  className="p-2 bg-gray-700 hover:bg-gray-600 rounded"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Public Key</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={bot.publicKey}
                  readOnly
                  className="flex-1 bg-gray-700 rounded px-3 py-2 font-mono text-sm"
                />
                <button
                  onClick={() => copyToClipboard(bot.publicKey)}
                  className="p-2 bg-gray-700 hover:bg-gray-600 rounded"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>

            <div>
              <button
                onClick={regenerateToken}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
              >
                <RefreshCw size={16} />
                Regenerate Token
              </button>
              <p className="text-xs text-gray-400 mt-2">
                This will invalidate your current bot token
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4">Slash Commands</h2>

          <div className="mb-6 p-4 bg-gray-700 rounded">
            <h3 className="font-semibold mb-3">Add New Command</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Command name (e.g., ping)"
                value={commandForm.name}
                onChange={(e) => setCommandForm({ ...commandForm, name: e.target.value })}
                className="w-full bg-gray-600 rounded px-3 py-2"
              />
              <input
                type="text"
                placeholder="Description"
                value={commandForm.description}
                onChange={(e) => setCommandForm({ ...commandForm, description: e.target.value })}
                className="w-full bg-gray-600 rounded px-3 py-2"
              />
              <button
                onClick={addCommand}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
              >
                <Plus size={16} />
                Add Command
              </button>
            </div>
          </div>

          {commands.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No commands registered yet</p>
          ) : (
            <div className="space-y-2">
              {commands.map((cmd) => (
                <div key={cmd.id} className="bg-gray-700 rounded p-4 flex justify-between items-center">
                  <div>
                    <div className="font-mono text-blue-400">/{cmd.name}</div>
                    <div className="text-sm text-gray-400">{cmd.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showTokenModal && newToken && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-4">New Bot Token</h2>
              <div className="p-4 bg-yellow-900 bg-opacity-30 border border-yellow-600 rounded mb-4">
                <p className="text-sm font-semibold mb-2">⚠️ Save this token now!</p>
                <p className="text-xs text-gray-400 mb-3">
                  You won't be able to see it again. Keep it secure!
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newToken}
                    readOnly
                    className="flex-1 bg-gray-700 rounded px-3 py-2 text-sm font-mono"
                  />
                  <button
                    onClick={() => copyToClipboard(newToken)}
                    className="p-2 bg-gray-700 hover:bg-gray-600 rounded"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowTokenModal(false);
                  setNewToken(null);
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded"
              >
                I've Saved My Token
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
