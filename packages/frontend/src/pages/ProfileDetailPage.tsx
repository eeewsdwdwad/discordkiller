import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { profilesApi } from '../lib/profiles-api';
import { Profile, Fingerprint } from '@nexus/shared';
import Button from '../components/Button';
import Card from '../components/Card';

export const ProfileDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fingerprint, setFingerprint] = useState<Fingerprint | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'fingerprint' | 'cookies' | 'extensions'>('overview');

  useEffect(() => {
    loadProfile();
  }, [id]);

  const loadProfile = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const [profileRes, fingerprintRes] = await Promise.all([
        profilesApi.get(id),
        profilesApi.getFingerprint(id),
      ]);
      setProfile(profileRes.data);
      setFingerprint(fingerprintRes.data);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRandomizeFingerprint = async () => {
    if (!id) return;

    try {
      const res = await profilesApi.randomizeFingerprint(id);
      setFingerprint(res.data);
    } catch (err) {
      alert('Failed to randomize fingerprint');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-primary">
        <div className="text-text-secondary">Loading profile...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-primary">
        <div className="text-text-secondary">Profile not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">{profile.name}</h1>
            <p className="text-text-secondary mt-1">{profile.notes}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => window.history.back()}>
              Back
            </Button>
            <Button onClick={() => alert('Launch browser - not implemented yet')}>
              Launch Browser
            </Button>
          </div>
        </div>

        <div className="bg-background-secondary rounded-lg shadow mb-6">
          <div className="border-b border-border-primary">
            <nav className="flex">
              {(['overview', 'fingerprint', 'cookies', 'extensions'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3 text-sm font-medium capitalize ${
                    activeTab === tab
                      ? 'border-b-2 border-primary-500 text-primary-500'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <OverviewTab profile={profile} />
            )}
            {activeTab === 'fingerprint' && fingerprint && (
              <FingerprintTab
                fingerprint={fingerprint}
                onRandomize={handleRandomizeFingerprint}
              />
            )}
            {activeTab === 'cookies' && (
              <div className="text-gray-600">Cookies management - coming soon</div>
            )}
            {activeTab === 'extensions' && (
              <div className="text-gray-600">Extensions management - coming soon</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const OverviewTab: React.FC<{ profile: Profile }> = ({ profile }) => {
  return (
    <div className="space-y-6">
      <Card>
        <h3 className="text-lg font-semibold mb-4">Profile Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-600">Status</label>
            <p className="font-medium">{profile.status}</p>
          </div>
          <div>
            <label className="text-sm text-gray-600">Group</label>
            <p className="font-medium">{profile.group?.name || 'None'}</p>
          </div>
          <div>
            <label className="text-sm text-gray-600">Platform Preset</label>
            <p className="font-medium">{profile.platformPreset || 'None'}</p>
          </div>
          <div>
            <label className="text-sm text-gray-600">Use Count</label>
            <p className="font-medium">{profile.useCount}</p>
          </div>
          <div>
            <label className="text-sm text-gray-600">Last Used</label>
            <p className="font-medium">
              {profile.lastUsed ? new Date(profile.lastUsed).toLocaleString() : 'Never'}
            </p>
          </div>
          <div>
            <label className="text-sm text-gray-600">Created</label>
            <p className="font-medium">{new Date(profile.createdAt).toLocaleString()}</p>
          </div>
        </div>
      </Card>

      {profile.startupUrls && profile.startupUrls.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold mb-4">Startup URLs</h3>
          <ul className="space-y-2">
            {profile.startupUrls.map((url, i) => (
              <li key={i} className="text-sm text-gray-700">
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {url}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
};

const FingerprintTab: React.FC<{
  fingerprint: Fingerprint;
  onRandomize: () => void;
}> = ({ fingerprint, onRandomize }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Browser Fingerprint</h3>
        <Button onClick={onRandomize} variant="secondary">
          Randomize All
        </Button>
      </div>

      <Card>
        <h4 className="font-semibold mb-3">Navigator Properties</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <label className="text-gray-600">User Agent</label>
            <p className="font-mono text-xs break-all">{fingerprint.userAgent}</p>
          </div>
          <div>
            <label className="text-gray-600">Platform</label>
            <p className="font-medium">{fingerprint.platform}</p>
          </div>
          <div>
            <label className="text-gray-600">Language</label>
            <p className="font-medium">{fingerprint.language}</p>
          </div>
          <div>
            <label className="text-gray-600">Languages</label>
            <p className="font-medium">{fingerprint.languages.join(', ')}</p>
          </div>
          <div>
            <label className="text-gray-600">Hardware Concurrency</label>
            <p className="font-medium">{fingerprint.hardwareConcurrency}</p>
          </div>
          <div>
            <label className="text-gray-600">Device Memory</label>
            <p className="font-medium">{fingerprint.deviceMemory} GB</p>
          </div>
          <div>
            <label className="text-gray-600">Max Touch Points</label>
            <p className="font-medium">{fingerprint.maxTouchPoints}</p>
          </div>
          <div>
            <label className="text-gray-600">Vendor</label>
            <p className="font-medium">{fingerprint.vendor}</p>
          </div>
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">Screen Properties</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <label className="text-gray-600">Screen Resolution</label>
            <p className="font-medium">{fingerprint.screenWidth} x {fingerprint.screenHeight}</p>
          </div>
          <div>
            <label className="text-gray-600">Available Resolution</label>
            <p className="font-medium">{fingerprint.availWidth} x {fingerprint.availHeight}</p>
          </div>
          <div>
            <label className="text-gray-600">Color Depth</label>
            <p className="font-medium">{fingerprint.colorDepth} bit</p>
          </div>
          <div>
            <label className="text-gray-600">Pixel Ratio</label>
            <p className="font-medium">{fingerprint.pixelRatio}</p>
          </div>
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">WebGL</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <label className="text-gray-600">Vendor</label>
            <p className="font-medium">{fingerprint.webglVendor}</p>
          </div>
          <div>
            <label className="text-gray-600">Renderer</label>
            <p className="font-medium">{fingerprint.webglRenderer}</p>
          </div>
          <div>
            <label className="text-gray-600">Unmasked</label>
            <p className="font-medium">{fingerprint.webglUnmasked ? 'Yes' : 'No'}</p>
          </div>
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">Privacy & Noise</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <label className="text-gray-600">Canvas Noise</label>
            <p className="font-medium">{fingerprint.canvasNoise}</p>
          </div>
          <div>
            <label className="text-gray-600">Audio Noise</label>
            <p className="font-medium">{fingerprint.audioNoise ? 'Enabled' : 'Disabled'}</p>
          </div>
          <div>
            <label className="text-gray-600">Client Rects Noise</label>
            <p className="font-medium">{fingerprint.clientRectsNoise ? 'Enabled' : 'Disabled'}</p>
          </div>
          <div>
            <label className="text-gray-600">Do Not Track</label>
            <p className="font-medium">{fingerprint.doNotTrack || 'Not set'}</p>
          </div>
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">Timezone & Location</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <label className="text-gray-600">Timezone</label>
            <p className="font-medium">{fingerprint.timezone}</p>
          </div>
          <div>
            <label className="text-gray-600">Timezone Offset</label>
            <p className="font-medium">{fingerprint.timezoneOffset} minutes</p>
          </div>
          {fingerprint.geolocationLat && fingerprint.geolocationLon && (
            <>
              <div>
                <label className="text-gray-600">Latitude</label>
                <p className="font-medium">{fingerprint.geolocationLat}</p>
              </div>
              <div>
                <label className="text-gray-600">Longitude</label>
                <p className="font-medium">{fingerprint.geolocationLon}</p>
              </div>
            </>
          )}
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">WebRTC</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <label className="text-gray-600">Enabled</label>
            <p className="font-medium">{fingerprint.webrtcEnabled ? 'Yes' : 'No'}</p>
          </div>
          {fingerprint.webrtcPublicIp && (
            <div>
              <label className="text-gray-600">Public IP</label>
              <p className="font-medium">{fingerprint.webrtcPublicIp}</p>
            </div>
          )}
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">Connection</h4>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <label className="text-gray-600">Type</label>
            <p className="font-medium">{fingerprint.connectionType}</p>
          </div>
          <div>
            <label className="text-gray-600">Downlink</label>
            <p className="font-medium">{fingerprint.connectionDownlink} Mbps</p>
          </div>
          <div>
            <label className="text-gray-600">RTT</label>
            <p className="font-medium">{fingerprint.connectionRtt} ms</p>
          </div>
        </div>
      </Card>

      <Card>
        <h4 className="font-semibold mb-3">Fonts ({fingerprint.fonts.length})</h4>
        <div className="flex flex-wrap gap-2">
          {fingerprint.fonts.map((font, i) => (
            <span key={i} className="px-2 py-1 bg-gray-100 text-xs rounded">
              {font}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
};
