import React from 'react';
import { Profile, ProfileStatus } from '@nexus/shared';
import { Card } from './Card';
import { Badge } from './Badge';

interface ProfileCardProps {
  profile: Profile;
  onOpen?: (profile: Profile) => void;
  onEdit?: (profile: Profile) => void;
  onDelete?: (profile: Profile) => void;
  onClone?: (profile: Profile) => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  onOpen,
  onEdit,
  onDelete,
  onClone,
}) => {
  const statusColors: Record<ProfileStatus, string> = {
    ACTIVE: 'bg-green-500',
    INACTIVE: 'bg-gray-500',
    ARCHIVED: 'bg-yellow-500',
  };

  const formatDate = (date?: Date) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleDateString();
  };

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <div onClick={() => onOpen?.(profile)} className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-gray-900 mb-1">
              {profile.name}
            </h3>
            {profile.notes && (
              <p className="text-sm text-gray-600 line-clamp-2">{profile.notes}</p>
            )}
          </div>
          <div className={`w-3 h-3 rounded-full ${statusColors[profile.status]} ml-2`} />
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {profile.group && (
            <Badge style={{ backgroundColor: profile.group.color }}>
              {profile.group.name}
            </Badge>
          )}
          {profile.platformPreset && (
            <Badge variant="secondary">{profile.platformPreset}</Badge>
          )}
          {profile.tags?.map(tag => (
            <Badge key={tag.id} style={{ backgroundColor: tag.color }}>
              {tag.name}
            </Badge>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
          <div>
            <span className="font-medium">Last used:</span> {formatDate(profile.lastUsed)}
          </div>
          <div>
            <span className="font-medium">Uses:</span> {profile.useCount}
          </div>
          <div>
            <span className="font-medium">Created:</span> {formatDate(profile.createdAt)}
          </div>
        </div>

        <div className="flex gap-2 pt-3 border-t border-gray-200" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onOpen?.(profile)}
            className="flex-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Open
          </button>
          <button
            onClick={() => onEdit?.(profile)}
            className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            Edit
          </button>
          <button
            onClick={() => onClone?.(profile)}
            className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            Clone
          </button>
          <button
            onClick={() => onDelete?.(profile)}
            className="px-3 py-1.5 text-sm bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </Card>
  );
};
