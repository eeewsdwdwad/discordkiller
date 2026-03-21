import { useState, useEffect } from 'react';
import { Card } from './Card';

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'PLATFORM' | 'ACHIEVEMENT' | 'SERVER';
}

interface UserBadge {
  id: string;
  earnedAt: string;
  badge: Badge;
}

interface BadgeShowcaseProps {
  userId: string;
}

export const BadgeShowcase = ({ userId }: BadgeShowcaseProps) => {
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'PLATFORM' | 'ACHIEVEMENT' | 'SERVER'>('ALL');

  useEffect(() => {
    fetchBadges();
  }, [userId]);

  const fetchBadges = async () => {
    try {
      const response = await fetch(`/api/badges/users/${userId}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setBadges(data);
      }
    } catch (error) {
      console.error('Failed to fetch badges:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBadges = filter === 'ALL'
    ? badges
    : badges.filter((ub) => ub.badge.type === filter);

  const getBadgeColor = (type: Badge['type']) => {
    switch (type) {
      case 'PLATFORM':
        return 'bg-purple-500';
      case 'ACHIEVEMENT':
        return 'bg-blue-500';
      case 'SERVER':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <Card>
        <div className="p-4">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-700 rounded w-32 mb-4"></div>
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Badges</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1 rounded text-sm ${
                filter === 'ALL'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('PLATFORM')}
              className={`px-3 py-1 rounded text-sm ${
                filter === 'PLATFORM'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Platform
            </button>
            <button
              onClick={() => setFilter('ACHIEVEMENT')}
              className={`px-3 py-1 rounded text-sm ${
                filter === 'ACHIEVEMENT'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Achievement
            </button>
            <button
              onClick={() => setFilter('SERVER')}
              className={`px-3 py-1 rounded text-sm ${
                filter === 'SERVER'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Server
            </button>
          </div>
        </div>

        {filteredBadges.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No badges earned yet
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredBadges.map((userBadge) => (
              <div
                key={userBadge.id}
                className="bg-gray-800 rounded-lg p-4 flex flex-col items-center text-center hover:bg-gray-700 transition-colors"
              >
                <div
                  className={`w-16 h-16 rounded-full ${getBadgeColor(
                    userBadge.badge.type
                  )} flex items-center justify-center text-white text-3xl mb-2`}
                >
                  {userBadge.badge.icon}
                </div>
                <div className="font-semibold text-white text-sm mb-1">
                  {userBadge.badge.name}
                </div>
                <div className="text-xs text-gray-400 mb-2">
                  {userBadge.badge.description}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(userBadge.earnedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
