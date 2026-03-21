import { useState, useEffect } from 'react';
import { Music, ExternalLink, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';

interface SpotifyConnectionProps {
  onConnect: () => void;
}

export function SpotifyConnection({ onConnect }: SpotifyConnectionProps) {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    checkStatus();

    // Check for OAuth callback params
    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get('spotify_access_token');
    const refreshToken = params.get('spotify_refresh_token');
    const expiresIn = params.get('spotify_expires_in');

    if (accessToken && refreshToken && expiresIn) {
      handleCallback(accessToken, refreshToken, parseInt(expiresIn));
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const checkStatus = async () => {
    try {
      const response = await api.get('/activities/spotify/status');
      setConnected(response.data.connected);
    } catch (error) {
      console.error('Failed to check Spotify status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCallback = async (accessToken: string, refreshToken: string, expiresIn: number) => {
    try {
      await api.post('/activities/spotify/connect', {
        accessToken,
        refreshToken,
        expiresIn
      });
      setConnected(true);
      onConnect();
    } catch (error) {
      console.error('Failed to connect Spotify:', error);
    }
  };

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const response = await api.get('/activities/spotify/auth');
      window.location.href = response.data.authUrl;
    } catch (error) {
      console.error('Failed to get Spotify auth URL:', error);
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await api.delete('/activities/spotify/disconnect');
      setConnected(false);
    } catch (error) {
      console.error('Failed to disconnect Spotify:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
          <Music className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-white">Spotify</h3>
          <p className="text-sm text-gray-400">
            {connected ? 'Connected' : 'Display your Spotify activity'}
          </p>
        </div>
      </div>

      {connected ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-green-400">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Your Spotify activity is being displayed</span>
          </div>
          <button
            onClick={handleDisconnect}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={handleConnect}
          disabled={connecting}
          className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {connecting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <ExternalLink className="w-4 h-4" />
              Connect Spotify
            </>
          )}
        </button>
      )}
    </div>
  );
}
