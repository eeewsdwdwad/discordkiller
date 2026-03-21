import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../lib/api';
import { Button, Input, Modal } from '../../components';

interface Webhook {
  id: string;
  name: string;
  avatar?: string;
  channelId: string;
  channelName: string;
  token: string;
  createdAt: string;
}

interface WebhookLog {
  id: string;
  statusCode: number;
  content?: string;
  error?: string;
  retries: number;
  createdAt: string;
}

export function WebhooksPage() {
  const { serverId } = useParams<{ serverId: string }>();
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<Webhook | null>(null);
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    channelId: '',
    avatar: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadWebhooks();
    loadChannels();
  }, [serverId]);

  const loadWebhooks = async () => {
    try {
      const response = await api.get(`/servers/${serverId}/webhooks`);
      setWebhooks(response.data);
    } catch (err) {
      console.error('Failed to load webhooks', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadChannels = async () => {
    try {
      const response = await api.get(`/servers/${serverId}/channels`);
      setChannels(response.data);
    } catch (err) {
      console.error('Failed to load channels', err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await api.post('/webhooks', {
        serverId,
        ...formData,
      });
      setShowCreateModal(false);
      setFormData({ name: '', channelId: '', avatar: '' });
      loadWebhooks();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create webhook');
    }
  };

  const handleDelete = async (webhookId: string) => {
    if (!confirm('Are you sure you want to delete this webhook?')) return;

    try {
      await api.delete(`/webhooks/${webhookId}`);
      loadWebhooks();
    } catch (err) {
      alert('Failed to delete webhook');
    }
  };

  const handleCopyUrl = (webhook: Webhook) => {
    const url = `${window.location.origin}/api/webhooks/${webhook.id}/${webhook.token}`;
    navigator.clipboard.writeText(url);
    alert('Webhook URL copied to clipboard!');
  };

  const handleViewLogs = async (webhook: Webhook) => {
    setSelectedWebhook(webhook);
    setShowLogsModal(true);
    try {
      const response = await api.get(`/webhooks/${webhook.id}/logs`);
      setLogs(response.data.logs);
    } catch (err) {
      console.error('Failed to load logs', err);
    }
  };

  const handleTestWebhook = async (webhook: Webhook) => {
    try {
      const url = `/webhooks/${webhook.id}/${webhook.token}`;
      await api.post(url, {
        content: 'This is a test message from the webhook!',
      });
      alert('Test message sent successfully!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to send test message');
    }
  };

  if (isLoading) {
    return <div className="p-6 bg-background-primary text-text-secondary">Loading webhooks...</div>;
  }

  return (
    <div className="p-6 bg-background-primary min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Webhooks</h1>
        <Button onClick={() => setShowCreateModal(true)}>Create Webhook</Button>
      </div>

      {webhooks.length === 0 ? (
        <div className="text-center py-12 text-text-secondary">
          <p>No webhooks yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {webhooks.map((webhook) => (
            <div
              key={webhook.id}
              className="bg-background-secondary rounded-lg p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                {webhook.avatar && (
                  <img
                    src={webhook.avatar}
                    alt={webhook.name}
                    className="w-12 h-12 rounded-full"
                  />
                )}
                <div>
                  <h3 className="text-text-primary font-semibold">{webhook.name}</h3>
                  <p className="text-sm text-text-secondary">#{webhook.channelName}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => handleCopyUrl(webhook)}
                >
                  Copy URL
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => handleTestWebhook(webhook)}
                >
                  Test
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => handleViewLogs(webhook)}
                >
                  Logs
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDelete(webhook.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Webhook"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Webhook Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="My Webhook"
            required
            fullWidth
          />

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Channel
            </label>
            <select
              value={formData.channelId}
              onChange={(e) => setFormData({ ...formData, channelId: e.target.value })}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              required
            >
              <option value="">Select a channel</option>
              {channels.map((channel) => (
                <option key={channel.id} value={channel.id}>
                  #{channel.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Avatar URL (optional)"
            value={formData.avatar}
            onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
            placeholder="https://example.com/avatar.png"
            fullWidth
          />

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button type="submit" fullWidth>
              Create
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showLogsModal}
        onClose={() => setShowLogsModal(false)}
        title={`Webhook Logs - ${selectedWebhook?.name}`}
      >
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-gray-400 text-center py-4">No logs yet</p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className={`p-3 rounded-lg ${
                  log.statusCode >= 200 && log.statusCode < 300
                    ? 'bg-green-500/10 border border-green-500'
                    : 'bg-red-500/10 border border-red-500'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span
                    className={`font-semibold ${
                      log.statusCode >= 200 && log.statusCode < 300
                        ? 'text-green-500'
                        : 'text-red-500'
                    }`}
                  >
                    {log.statusCode}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
                {log.content && (
                  <p className="text-sm text-gray-300 mb-1">{log.content}</p>
                )}
                {log.error && (
                  <p className="text-sm text-red-400">{log.error}</p>
                )}
                {log.retries > 0 && (
                  <p className="text-xs text-gray-400">Retries: {log.retries}</p>
                )}
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
