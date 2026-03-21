import React, { useState, useEffect } from 'react';
import { profilesApi, groupsApi, presetsApi, ProfileQueryParams } from '../lib/profiles-api';
import { Profile, ProfileGroup, PlatformPreset } from '@nexus/shared';
import { ProfileCard } from '../components/ProfileCard';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';

export const ProfilesPage: React.FC = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [groups, setGroups] = useState<ProfileGroup[]>([]);
  const [presets, setPresets] = useState<PlatformPreset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBulkCreateModal, setShowBulkCreateModal] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    loadData();
  }, [searchQuery, selectedGroup, selectedStatus, pagination.page]);

  const loadData = async () => {
    try {
      setLoading(true);
      const params: ProfileQueryParams = {
        page: pagination.page,
        limit: pagination.limit,
        search: searchQuery || undefined,
        groupId: selectedGroup || undefined,
        status: selectedStatus as any || undefined,
      };

      const [profilesRes, groupsRes, presetsRes] = await Promise.all([
        profilesApi.list(params),
        groupsApi.list(),
        presetsApi.list(),
      ]);

      setProfiles(profilesRes.data.profiles);
      setPagination(profilesRes.data.pagination);
      setGroups(groupsRes.data);
      setPresets(presetsRes.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load profiles');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = () => {
    setShowCreateModal(true);
  };

  const handleDeleteProfile = async (profile: Profile) => {
    if (!confirm(`Delete profile "${profile.name}"?`)) return;

    try {
      await profilesApi.delete(profile.id);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete profile');
    }
  };

  const handleCloneProfile = async (profile: Profile) => {
    try {
      await profilesApi.clone(profile.id);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to clone profile');
    }
  };

  if (loading && profiles.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-primary">
        <div className="text-text-secondary">Loading profiles...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-text-primary">Browser Profiles</h1>
          <div className="flex gap-2">
            <Button onClick={() => setShowBulkCreateModal(true)} variant="secondary">
              Bulk Create
            </Button>
            <Button onClick={handleCreateProfile}>
              Create Profile
            </Button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              placeholder="Search profiles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Groups</option>
              {groups.map(group => (
                <option key={group.id} value={group.id}>{group.name}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="ARCHIVED">Archived</option>
            </select>

            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`flex-1 px-3 py-2 rounded ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex-1 px-3 py-2 rounded ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
              >
                List
              </button>
            </div>
          </div>
        </div>

        {profiles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">No profiles found</p>
            <Button onClick={handleCreateProfile}>Create Your First Profile</Button>
          </div>
        ) : (
          <>
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
              {profiles.map(profile => (
                <ProfileCard
                  key={profile.id}
                  profile={profile}
                  onOpen={(p) => window.location.href = `/profiles/${p.id}`}
                  onEdit={(p) => window.location.href = `/profiles/${p.id}/edit`}
                  onDelete={handleDeleteProfile}
                  onClone={handleCloneProfile}
                />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <Button
                  variant="secondary"
                  disabled={pagination.page === 1}
                  onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                >
                  Previous
                </Button>
                <span className="px-4 py-2">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <Button
                  variant="secondary"
                  disabled={pagination.page === pagination.pages}
                  onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {showCreateModal && (
        <CreateProfileModal
          groups={groups}
          presets={presets}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {showBulkCreateModal && (
        <BulkCreateModal
          groups={groups}
          presets={presets}
          onClose={() => setShowBulkCreateModal(false)}
          onSuccess={() => {
            setShowBulkCreateModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
};

const CreateProfileModal: React.FC<{
  groups: ProfileGroup[];
  presets: PlatformPreset[];
  onClose: () => void;
  onSuccess: () => void;
}> = ({ groups, presets, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    notes: '',
    groupId: '',
    platformPreset: '',
    startupUrls: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await profilesApi.create({
        ...formData,
        startupUrls: formData.startupUrls.split('\n').filter(u => u.trim()),
        groupId: formData.groupId || undefined,
        platformPreset: formData.platformPreset || undefined,
      });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Create Profile">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <Input
          label="Profile Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Group
          </label>
          <select
            value={formData.groupId}
            onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">No Group</option>
            {groups.map(group => (
              <option key={group.id} value={group.id}>{group.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Platform Preset
          </label>
          <select
            value={formData.platformPreset}
            onChange={(e) => setFormData({ ...formData, platformPreset: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Random</option>
            {presets.map(preset => (
              <option key={preset.id} value={preset.id}>{preset.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Startup URLs (one per line)
          </label>
          <textarea
            value={formData.startupUrls}
            onChange={(e) => setFormData({ ...formData, startupUrls: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            rows={3}
            placeholder="https://example.com"
          />
        </div>

        <div className="flex gap-2 pt-4">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? 'Creating...' : 'Create Profile'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const BulkCreateModal: React.FC<{
  groups: ProfileGroup[];
  presets: PlatformPreset[];
  onClose: () => void;
  onSuccess: () => void;
}> = ({ groups, presets, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    count: 10,
    namePrefix: 'Profile',
    groupId: '',
    platformPreset: '',
    randomizeFingerprints: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await profilesApi.bulkCreate({
        ...formData,
        groupId: formData.groupId || undefined,
        platformPreset: formData.platformPreset || undefined,
      });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create profiles');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Bulk Create Profiles">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <Input
          label="Number of Profiles"
          type="number"
          min={1}
          max={100}
          value={formData.count}
          onChange={(e) => setFormData({ ...formData, count: parseInt(e.target.value) })}
          required
        />

        <Input
          label="Name Prefix"
          value={formData.namePrefix}
          onChange={(e) => setFormData({ ...formData, namePrefix: e.target.value })}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Group
          </label>
          <select
            value={formData.groupId}
            onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">No Group</option>
            {groups.map(group => (
              <option key={group.id} value={group.id}>{group.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Platform Preset
          </label>
          <select
            value={formData.platformPreset}
            onChange={(e) => setFormData({ ...formData, platformPreset: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">Random</option>
            {presets.map(preset => (
              <option key={preset.id} value={preset.id}>{preset.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="randomize"
            checked={formData.randomizeFingerprints}
            onChange={(e) => setFormData({ ...formData, randomizeFingerprints: e.target.checked })}
            className="mr-2"
          />
          <label htmlFor="randomize" className="text-sm text-gray-700">
            Randomize fingerprints for each profile
          </label>
        </div>

        <div className="flex gap-2 pt-4">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? 'Creating...' : `Create ${formData.count} Profiles`}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};
