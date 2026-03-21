import { useState, useEffect } from 'react';
import { subscriptionsApi, ServerBoost, Subscription } from '../lib/subscriptions-api';
import { Zap, Crown, X } from 'lucide-react';
import Modal from './Modal';

interface ServerBoostModalProps {
  serverId: string;
  serverName: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ServerBoostModal({
  serverId,
  serverName,
  isOpen,
  onClose,
}: ServerBoostModalProps) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [boosts, setBoosts] = useState<ServerBoost[]>([]);
  const [boostLevel, setBoostLevel] = useState(0);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, serverId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [subData, boostData] = await Promise.all([
        subscriptionsApi.getCurrentSubscription(),
        subscriptionsApi.getServerBoosts(serverId),
      ]);
      setSubscription(subData);
      setBoosts(boostData.boosts);
      setBoostLevel(boostData.level);
    } catch (error) {
      console.error('Failed to load boost data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBoost = async () => {
    try {
      setProcessing(true);
      await subscriptionsApi.boostServer(serverId);
      await loadData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to boost server');
    } finally {
      setProcessing(false);
    }
  };

  const handleRemoveBoost = async () => {
    try {
      setProcessing(true);
      await subscriptionsApi.removeBoost(serverId);
      await loadData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to remove boost');
    } finally {
      setProcessing(false);
    }
  };

  const userBoost = boosts.find(
    (b) => b.userId === localStorage.getItem('userId')
  );

  const availableBoosts =
    subscription?.features.serverBoosts || 0;
  const usedBoosts = boosts.filter(
    (b) => b.userId === localStorage.getItem('userId')
  ).length;

  const getBoostLevelBenefits = (level: number) => {
    switch (level) {
      case 1:
        return ['50 extra emoji slots', 'Better audio quality', 'Custom server banner'];
      case 2:
        return ['100 extra emoji slots', 'HD audio quality', 'Animated server icon', 'Custom invite background'];
      case 3:
        return ['200 extra emoji slots', '4K audio quality', 'Animated server banner', 'Custom role icons', 'Vanity URL'];
      default:
        return [];
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Boost ${serverName}`}>
      {loading ? (
        <div className="text-center py-8">
          <div className="text-gray-400">Loading...</div>
        </div>
      ) : (
        <div className="space-y-6">
          {subscription?.tier === 'FREE' ? (
            <div className="bg-purple-900/20 border border-purple-500 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Crown className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-white font-semibold mb-1">
                    Premium Required
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Server boosts are available with NEXUS Pro and Pro+ subscriptions.
                    Upgrade to unlock this feature!
                  </p>
                  <button
                    onClick={() => (window.location.href = '/subscription')}
                    className="mt-3 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition"
                  >
                    View Plans
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-white font-semibold">Current Boost Level</h3>
                    <p className="text-gray-400 text-sm">
                      {boosts.length} active boost{boosts.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-6 h-6 text-yellow-500" />
                    <span className="text-2xl font-bold text-white">
                      Level {boostLevel}
                    </span>
                  </div>
                </div>

                {boostLevel > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-gray-400 font-semibold">Benefits:</p>
                    <ul className="space-y-1">
                      {getBoostLevelBenefits(boostLevel).map((benefit, index) => (
                        <li key={index} className="text-sm text-gray-300 flex items-center gap-2">
                          <Zap className="w-3 h-3 text-yellow-500" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="bg-gray-800 rounded-lg p-4">
                <h3 className="text-white font-semibold mb-2">Your Boosts</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Available: {availableBoosts - usedBoosts} / {availableBoosts}
                </p>

                {userBoost ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-yellow-500" />
                      <span className="text-gray-300">You boosted this server</span>
                    </div>
                    <button
                      onClick={handleRemoveBoost}
                      disabled={processing}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition disabled:opacity-50"
                    >
                      {processing ? 'Removing...' : 'Remove Boost'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleBoost}
                    disabled={processing || usedBoosts >= availableBoosts}
                    className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processing
                      ? 'Boosting...'
                      : usedBoosts >= availableBoosts
                      ? 'No Boosts Available'
                      : 'Boost This Server'}
                  </button>
                )}
              </div>

              {boosts.length > 0 && (
                <div className="bg-gray-800 rounded-lg p-4">
                  <h3 className="text-white font-semibold mb-3">
                    Server Boosters ({boosts.length})
                  </h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {boosts.map((boost) => (
                      <div
                        key={boost.id}
                        className="flex items-center gap-3 p-2 bg-gray-700 rounded"
                      >
                        {boost.user.avatar ? (
                          <img
                            src={boost.user.avatar}
                            alt={boost.user.username}
                            className="w-8 h-8 rounded-full"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-semibold">
                            {boost.user.username[0].toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-white text-sm">{boost.user.username}</p>
                          <p className="text-gray-400 text-xs">
                            Expires: {new Date(boost.expiresAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Zap className="w-4 h-4 text-yellow-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
