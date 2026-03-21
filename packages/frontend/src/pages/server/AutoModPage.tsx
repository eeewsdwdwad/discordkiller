import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../lib/api';
import Button from '../../components/Button';
import Card from '../../components/Card';
import CreateAutoModRuleModal from '../../components/CreateAutoModRuleModal';
import { SettingsPageSkeleton } from '../../components/SkeletonLoader';

interface AutoModRule {
  id: string;
  name: string;
  enabled: boolean;
  type: string;
  config: any;
  actions: any;
  exemptRoles: string[];
  createdAt: string;
}

interface ModAction {
  id: string;
  type: string;
  reason: string | null;
  duration: number | null;
  createdAt: string;
  user: { id: string; username: string; avatar: string | null };
  moderator: { id: string; username: string; avatar: string | null } | null;
}

const AutoModPage: React.FC = () => {
  const { serverId } = useParams<{ serverId: string }>();
  const [rules, setRules] = useState<AutoModRule[]>([]);
  const [actions, setActions] = useState<ModAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'rules' | 'log'>('rules');

  useEffect(() => {
    loadRules();
    loadActions();
  }, [serverId]);

  const loadRules = async () => {
    try {
      const response = await api.get(`/servers/${serverId}/automod/rules`);
      setRules(response.data);
    } catch (error) {
      console.error('Failed to load automod rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadActions = async () => {
    try {
      const response = await api.get(`/servers/${serverId}/automod/actions`);
      setActions(response.data.actions);
    } catch (error) {
      console.error('Failed to load mod actions:', error);
    }
  };

  const toggleRule = async (ruleId: string, enabled: boolean) => {
    try {
      await api.patch(`/servers/${serverId}/automod/rules/${ruleId}`, { enabled });
      setRules(rules.map(r => r.id === ruleId ? { ...r, enabled } : r));
    } catch (error) {
      console.error('Failed to toggle rule:', error);
    }
  };

  const deleteRule = async (ruleId: string) => {
    if (!confirm('Are you sure you want to delete this rule?')) return;
    try {
      await api.delete(`/servers/${serverId}/automod/rules/${ruleId}`);
      setRules(rules.filter(r => r.id !== ruleId));
    } catch (error) {
      console.error('Failed to delete rule:', error);
    }
  };

  const getRuleTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      KEYWORD: 'Keyword Filter', SPAM: 'Spam Detection', MENTION_SPAM: 'Mention Spam',
      LINK: 'Link Filter', CAPS: 'Caps Filter', EMOJI_SPAM: 'Emoji Spam', RAID: 'Raid Protection',
    };
    return labels[type] || type;
  };

  const getActionLabel = (type: string) => {
    const labels: Record<string, string> = {
      DELETE: 'Delete Message', WARN: 'Warn User', TIMEOUT: 'Timeout User',
      KICK: 'Kick User', BAN: 'Ban User',
    };
    return labels[type] || type;
  };

  if (loading) return <SettingsPageSkeleton />;

  return (
    <div className="flex-1 flex flex-col h-screen bg-background-primary">
      <div className="p-6 border-b border-border-primary">
        <h1 className="text-2xl font-bold text-text-primary mb-2">AutoMod Settings</h1>
        <p className="text-text-secondary">Configure automated moderation for your server</p>
      </div>
      <div className="flex border-b border-border-primary">
        <button onClick={() => setActiveTab('rules')}
          className={`px-6 py-3 font-medium ${activeTab === 'rules' ? 'text-primary-500 border-b-2 border-primary-500' : 'text-text-secondary hover:text-text-primary'}`}>
          Rules
        </button>
        <button onClick={() => setActiveTab('log')}
          className={`px-6 py-3 font-medium ${activeTab === 'log' ? 'text-primary-500 border-b-2 border-primary-500' : 'text-text-secondary hover:text-text-primary'}`}>
          Mod Log
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'rules' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <p className="text-text-secondary">{rules.length} active rules</p>
              <Button onClick={() => setShowCreateModal(true)}>Create Rule</Button>
            </div>
            {rules.length === 0 ? (
              <Card><div className="text-center py-8">
                <p className="text-text-secondary mb-4">No automod rules configured</p>
                <Button onClick={() => setShowCreateModal(true)}>Create Your First Rule</Button>
              </div></Card>
            ) : (
              rules.map(rule => (
                <Card key={rule.id}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-text-primary">{rule.name}</h3>
                        <span className="px-2 py-1 text-xs rounded bg-background-tertiary text-text-secondary">
                          {getRuleTypeLabel(rule.type)}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded ${rule.enabled ? 'bg-success-500/20 text-success-500' : 'bg-background-tertiary text-text-muted'}`}>
                          {rule.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <div className="text-sm text-text-secondary space-y-1">
                        <div><span className="font-medium">Actions:</span>{' '}
                          {Array.isArray(rule.actions) ? rule.actions.map((a: any) => getActionLabel(a.type)).join(', ') : getActionLabel(rule.actions.type)}
                        </div>
                        {rule.exemptRoles.length > 0 && (
                          <div><span className="font-medium">Exempt Roles:</span> {rule.exemptRoles.length}</div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => toggleRule(rule.id, !rule.enabled)}>
                        {rule.enabled ? 'Disable' : 'Enable'}
                      </Button>
                      <Button variant="danger" onClick={() => deleteRule(rule.id)}>Delete</Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
        {activeTab === 'log' && (
          <div className="space-y-4">
            <p className="text-text-secondary mb-4">{actions.length} recent actions</p>
            {actions.length === 0 ? (
              <Card><div className="text-center py-8"><p className="text-text-secondary">No moderation actions yet</p></div></Card>
            ) : (
              actions.map(action => (
                <Card key={action.id}>
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-text-primary">{action.user.username}</span>
                        <span className="text-text-muted">•</span>
                        <span className="text-text-secondary capitalize">{action.type}</span>
                        {action.duration && (<><span className="text-text-muted">•</span><span className="text-text-secondary">{action.duration}s</span></>)}
                      </div>
                      {action.reason && <p className="text-sm text-text-secondary">{action.reason}</p>}
                      <p className="text-xs text-text-muted mt-1">
                        {action.moderator ? `By ${action.moderator.username}` : 'By AutoMod'} • {new Date(action.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
      {showCreateModal && (
        <CreateAutoModRuleModal serverId={serverId!} onClose={() => setShowCreateModal(false)}
          onCreated={() => { setShowCreateModal(false); loadRules(); }} />
      )}
    </div>
  );
};

export default AutoModPage;
