import { useState } from 'react';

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

interface BadgeDisplayProps {
  badges: UserBadge[];
  maxDisplay?: number;
}

export const BadgeDisplay = ({ badges, maxDisplay = 5 }: BadgeDisplayProps) => {
  const [hoveredBadge, setHoveredBadge] = useState<string | null>(null);

  const displayBadges = badges.slice(0, maxDisplay);
  const remainingCount = badges.length - maxDisplay;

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

  return (
    <div className="flex items-center gap-2">
      {displayBadges.map((userBadge) => (
        <div
          key={userBadge.id}
          className="relative"
          onMouseEnter={() => setHoveredBadge(userBadge.id)}
          onMouseLeave={() => setHoveredBadge(null)}
        >
          <div
            className={`w-8 h-8 rounded-full ${getBadgeColor(
              userBadge.badge.type
            )} flex items-center justify-center text-white text-lg cursor-pointer transition-transform hover:scale-110`}
          >
            {userBadge.badge.icon}
          </div>

          {hoveredBadge === userBadge.id && (
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-50">
              <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg min-w-[200px]">
                <div className="font-semibold text-sm">{userBadge.badge.name}</div>
                <div className="text-xs text-gray-300 mt-1">
                  {userBadge.badge.description}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Earned: {new Date(userBadge.earnedAt).toLocaleDateString()}
                </div>
              </div>
              <div className="w-2 h-2 bg-gray-900 transform rotate-45 absolute top-full left-1/2 -translate-x-1/2 -mt-1"></div>
            </div>
          )}
        </div>
      ))}

      {remainingCount > 0 && (
        <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-white text-xs">
          +{remainingCount}
        </div>
      )}
    </div>
  );
};
