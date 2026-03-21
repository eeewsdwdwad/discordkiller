import { useState, useEffect } from 'react';
import { Plus, Bot, Settings, Trash2, Copy } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

interface BotData {
  id: string;
  name: string;
  description: string | null;
  avatar: string | null;
  verified: boolean;
  createdAt: string;
  _count: {
    installations: number;
    commands: number;
  };
}

export default function DeveloperPortal() {
  const user = useAuthStore((state) => state.user);
  const [bots, setBots] = useState<BotData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBot, setNewBot] = useState({ name: '', description: '' });
  const [createdBotToken, setCreatedBotToken] = useState<string | null>(null);

  useEffect(() => {
    fetchBots();
  }, []);

  const fetchBots = async () => {
    try {
      const response = await fetch('/api/bots', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      const data = await response.json();
      setBots(data);
    } catch (error) {
      console.error('Failed to fetch bots:', error);
    } finally {
      setLoading(false);
    }
  };

  const createBot = async () => {
    try {
      const response = await fetch('/api/bots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify(newBot),
      });
      const data = await response.json();
      setCreatedBotToken(data.token);
      setNewBot({ name: '', description: '' });
      fetchBots();
    } catch (error) {
      console.error('Failed to create bot:', error);
    }
  };

  const deleteBot = async (botId: string) => {
    if (!confirm('Are you sure you want to delete this bot?')) return;

    try {
      await fetch(`/api/bots/${botId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      fetchBots();
    } catch (error) {
      console.error('Failed to delete bot:', error);
    }
  };

  const copyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    alert('Token copied to clipboard!');
  };

  if (loading) {
    return <div className="p-8 bg-background-primary text-text-secondary">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background-primary text-text-primary">
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Developer Portal</h1>
            <p className="text-text-secondary">Create and manage your bots</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 px-4 py-2 rounded-lg"
          >
            <Plus size={20} />
            New Bot
          </button>
        </div>

        {bots.length === 0 ? (
          <div className="text-center py-16 bg-background-secondary rounded-lg">
            <Bot size={64} className="mx-auto mb-4 text-text-muted" />
            <h2 className="text-xl font-semibold mb-2">No bots yet</h2>
            <p className="text-text-secondary mb-4">Create your first bot to get started</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-primary-600 hover:bg-primary-700 px-6 py-2 rounded-lg"
            >
              Create Bot
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {bots.map((bot) => (
              <div key={bot.id} className="bg-background-secondary rounded-lg p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-background-tertiary rounded-full flex items-center justify-center">
                    {bot.avatar ? (
                      <img src={bot.avatar} alt={bot.name} className="w-full h-full rounded-full" />
                    ) : (
                      <Bot size={32} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-semibold">{bot.name}</h3>
                      {bot.verified && (
                        <span className="bg-primary-600 text-xs px-2 py-1 rounded">Verified</span>
                      )}
                    </div>
                    <p className="text-text-secondary text-sm">{bot.description || 'No description'}</p>
                    <div className="flex gap-4 mt-2 text-sm text-text-muted">
                      <span>{bot._count.installations} servers</span>
                      <span>{bot._count.commands} commands</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => (window.location.href = `/developer/bots/${bot.id}`)}
                    className="p-2 hover:bg-background-hover rounded"
                  >
                    <Settings size={20} />
                  </button>
                  <button
                    onClick={() => deleteBot(bot.id)}
                    className="p-2 hover:bg-error-600 rounded"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-background-secondary rounded-lg p-6 w-full max-w-md">
              <h2 className="text-2xl font-bold mb-4">Create New Bot</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Bot Name</label>
                  <input
                    type="text"
                    value={newBot.name}
                    onChange={(e) => setNewBot({ ...newBot, name: e.target.value })}
                    className="w-full bg-background-tertiary rounded px-3 py-2"
                    placeholder="My Awesome Bot"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    value={newBot.description}
                    onChange={(e) => setNewBot({ ...newBot, description: e.target.value })}
                    className="w-full bg-background-tertiary rounded px-3 py-2"
                    rows={3}
                    placeholder="What does your bot do?"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={createBot}
                    className="flex-1 bg-primary-600 hover:bg-primary-700 py-2 rounded"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateModal(false);
                      setCreatedBotToken(null);
                    }}
                    className="flex-1 bg-background-tertiary hover:bg-background-hover py-2 rounded"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              {createdBotToken && (
                <div className="mt-4 p-4 bg-warning-900 bg-opacity-30 border border-warning-600 rounded">
                  <p className="text-sm font-semibold mb-2">⚠️ Save your bot token!</p>
                  <p className="text-xs text-text-secondary mb-2">
                    This token will only be shown once. Keep it secure!
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={createdBotToken}
                      readOnly
                      className="flex-1 bg-background-tertiary rounded px-3 py-2 text-sm font-mono"
                    />
                    <button
                      onClick={() => copyToken(createdBotToken)}
                      className="p-2 bg-background-tertiary hover:bg-background-hover rounded"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
