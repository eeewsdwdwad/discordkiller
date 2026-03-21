import React, { useState } from 'react';
import api from '../../lib/api';
import Button from '../../components/Button';
import Input from '../../components/Input';

interface CreateAutoModRuleModalProps {
  serverId: string;
  onClose: () => void;
  onCreated: () => void;
}

const CreateAutoModRuleModal: React.FC<CreateAutoModRuleModalProps> = ({ serverId, onClose, onCreated }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<string>('KEYWORD');
  const [config, setConfig] = useState<any>({});
  const [actions, setActions] = useState<any[]>([{ type: 'DELETE' }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post(`/servers/${serverId}/automod/rules`, {
        name, type, config: getConfigForType(type), actions, exemptRoles: [],
      });
      onCreated();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create rule');
    } finally {
      setLoading(false);
    }
  };

  const getConfigForType = (ruleType: string) => {
    switch (ruleType) {
      case 'KEYWORD': return { keywords: config.keywords || [], useRegex: config.useRegex || false };
      case 'SPAM': return { maxMessages: config.maxMessages || 5, timeWindow: config.timeWindow || 5000 };
      case 'MENTION_SPAM': return { maxMentions: config.maxMentions || 10 };
      case 'LINK': return { blacklist: config.blacklist || [], blockAll: config.blockAll || false };
      case 'CAPS': return { minLength: config.minLength || 10, maxCapsPercentage: config.maxCapsPercentage || 70 };
      case 'EMOJI_SPAM': return { maxEmojis: config.maxEmojis || 10 };
      case 'RAID': return { maxJoins: config.maxJoins || 20, timeWindow: config.timeWindow || 60000 };
      default: return {};
    }
  };

  const renderConfigFields = () => {
    switch (type) {
      case 'KEYWORD':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Keywords (one per line)</label>
              <textarea className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" rows={4}
                value={(config.keywords || []).join('\n')}
                onChange={(e) => setConfig({ ...config, keywords: e.target.value.split('\n').filter(k => k.trim()) })}
                placeholder="badword1&#10;badword2" />
            </div>
            <label className="flex items-center gap-2 text-gray-300">
              <input type="checkbox" checked={config.useRegex || false}
                onChange={(e) => setConfig({ ...config, useRegex: e.target.checked })} />
              Use regex patterns
            </label>
          </div>
        );
      case 'SPAM':
        return (
          <div className="space-y-4">
            <Input label="Max messages" type="number" value={config.maxMessages || 5}
              onChange={(e) => setConfig({ ...config, maxMessages: parseInt(e.target.value) })} />
            <Input label="Time window (ms)" type="number" value={config.timeWindow || 5000}
              onChange={(e) => setConfig({ ...config, timeWindow: parseInt(e.target.value) })} />
          </div>
        );
      case 'MENTION_SPAM':
        return <Input label="Max mentions per message" type="number" value={config.maxMentions || 10}
          onChange={(e) => setConfig({ ...config, maxMentions: parseInt(e.target.value) })} />;
      case 'LINK':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Blacklisted domains (one per line)</label>
              <textarea className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white" rows={4}
                value={(config.blacklist || []).join('\n')}
                onChange={(e) => setConfig({ ...config, blacklist: e.target.value.split('\n').filter(d => d.trim()) })}
                placeholder="spam.com&#10;malicious.net" />
            </div>
            <label className="flex items-center gap-2 text-gray-300">
              <input type="checkbox" checked={config.blockAll || false}
                onChange={(e) => setConfig({ ...config, blockAll: e.target.checked })} />
              Block all links
            </label>
          </div>
        );
      case 'CAPS':
        return (
          <div className="space-y-4">
            <Input label="Minimum message length" type="number" value={config.minLength || 10}
              onChange={(e) => setConfig({ ...config, minLength: parseInt(e.target.value) })} />
            <Input label="Max caps percentage" type="number" value={config.maxCapsPercentage || 70}
              onChange={(e) => setConfig({ ...config, maxCapsPercentage: parseInt(e.target.value) })} />
          </div>
        );
      case 'EMOJI_SPAM':
        return <Input label="Max emojis per message" type="number" value={config.maxEmojis || 10}
          onChange={(e) => setConfig({ ...config, maxEmojis: parseInt(e.target.value) })} />;
      case 'RAID':
        return (
          <div className="space-y-4">
            <Input label="Max joins" type="number" value={config.maxJoins || 20}
              onChange={(e) => setConfig({ ...config, maxJoins: parseInt(e.target.value) })} />
            <Input label="Time window (ms)" type="number" value={config.timeWindow || 60000}
              onChange={(e) => setConfig({ ...config, timeWindow: parseInt(e.target.value) })} />
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-white mb-4">Create AutoMod Rule</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Rule Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="My AutoMod Rule" required />
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Rule Type</label>
            <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
              value={type} onChange={(e) => { setType(e.target.value); setConfig({}); }}>
              <option value="KEYWORD">Keyword Filter</option>
              <option value="SPAM">Spam Detection</option>
              <option value="MENTION_SPAM">Mention Spam</option>
              <option value="LINK">Link Filter</option>
              <option value="CAPS">Caps Filter</option>
              <option value="EMOJI_SPAM">Emoji Spam</option>
              <option value="RAID">Raid Protection</option>
            </select>
          </div>
          {renderConfigFields()}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Actions</label>
            <div className="space-y-2">
              {actions.map((action, index) => (
                <div key={index} className="flex gap-2">
                  <select className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    value={action.type} onChange={(e) => {
                      const newActions = [...actions];
                      newActions[index] = { type: e.target.value };
                      setActions(newActions);
                    }}>
                    <option value="DELETE">Delete Message</option>
                    <option value="WARN">Warn User</option>
                    <option value="TIMEOUT">Timeout User</option>
                    <option value="KICK">Kick User</option>
                    <option value="BAN">Ban User</option>
                  </select>
                  {action.type === 'TIMEOUT' && (
                    <input type="number" className="w-24 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                      placeholder="Seconds" value={action.duration || 300}
                      onChange={(e) => {
                        const newActions = [...actions];
                        newActions[index] = { ...action, duration: parseInt(e.target.value) };
                        setActions(newActions);
                      }} />
                  )}
                </div>
              ))}
            </div>
          </div>
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Rule'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAutoModRuleModal;
