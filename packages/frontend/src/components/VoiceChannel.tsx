import { useState, useEffect, useRef } from 'react';
import { webrtcManager, VoiceUser } from '../lib/webrtc';
import { socketService } from '../lib/socket';
import VoiceControls from './VoiceControls';
import VoiceUserList from './VoiceUserList';

interface VoiceChannelProps {
  channelId: string;
  channelName: string;
  currentUserId: string;
  onClose: () => void;
}

export default function VoiceChannel({ channelId, channelName, currentUserId, onClose }: VoiceChannelProps) {
  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(false);
  const [deafened, setDeafened] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [voiceUsers, setVoiceUsers] = useState<Map<string, VoiceUser>>(new Map());
  const [connectionQuality, setConnectionQuality] = useState<'good' | 'poor' | 'disconnected'>('good');
  const [error, setError] = useState<string | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideosRef = useRef<Map<string, HTMLVideoElement>>(new Map());

  useEffect(() => {
    joinVoice();

    return () => {
      leaveVoice();
    };
  }, [channelId]);

  useEffect(() => {
    // Setup WebRTC callbacks
    webrtcManager.onUserStream((userId, stream) => {
      console.log('Received stream from user:', userId);

      // Update voice users
      setVoiceUsers(prev => {
        const updated = new Map(prev);
        const user = updated.get(userId) || {
          userId,
          username: 'User',
          muted: false,
          deafened: false,
          videoEnabled: false,
          screenSharing: false,
          speaking: false,
        };
        updated.set(userId, user);
        return updated;
      });

      // Attach stream to video element
      const videoElement = remoteVideosRef.current.get(userId);
      if (videoElement) {
        videoElement.srcObject = stream;
      }
    });

    webrtcManager.onUserLeft((userId) => {
      setVoiceUsers(prev => {
        const updated = new Map(prev);
        updated.delete(userId);
        return updated;
      });
      remoteVideosRef.current.delete(userId);
    });

    webrtcManager.onConnectionQuality((userId, quality) => {
      if (userId === currentUserId) {
        setConnectionQuality(quality);
      }
    });

    // Setup socket listeners for voice state changes
    socketService.onUserMuted((data) => {
      setVoiceUsers(prev => {
        const updated = new Map(prev);
        const user = updated.get(data.userId);
        if (user) {
          user.muted = data.muted;
          updated.set(data.userId, user);
        }
        return updated;
      });
    });

    socketService.onUserDeafened((data) => {
      setVoiceUsers(prev => {
        const updated = new Map(prev);
        const user = updated.get(data.userId);
        if (user) {
          user.deafened = data.deafened;
          updated.set(data.userId, user);
        }
        return updated;
      });
    });

    socketService.onUserVideo((data) => {
      setVoiceUsers(prev => {
        const updated = new Map(prev);
        const user = updated.get(data.userId);
        if (user) {
          user.videoEnabled = data.enabled;
          updated.set(data.userId, user);
        }
        return updated;
      });
    });

    socketService.onUserScreenShare((data) => {
      setVoiceUsers(prev => {
        const updated = new Map(prev);
        const user = updated.get(data.userId);
        if (user) {
          user.screenSharing = data.enabled;
          updated.set(data.userId, user);
        }
        return updated;
      });
    });
  }, [currentUserId]);

  const joinVoice = async () => {
    try {
      setError(null);
      const stream = await webrtcManager.joinVoiceChannel(channelId, currentUserId, true);

      // Attach local stream to video element
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      setConnected(true);
    } catch (err: any) {
      console.error('Failed to join voice:', err);
      setError(err.message || 'Failed to join voice channel');
    }
  };

  const leaveVoice = async () => {
    await webrtcManager.leaveVoiceChannel();
    setConnected(false);
    setVoiceUsers(new Map());
  };

  const handleMuteToggle = () => {
    const newMuted = !muted;
    setMuted(newMuted);
    webrtcManager.setMuted(newMuted);
  };

  const handleDeafenToggle = () => {
    const newDeafened = !deafened;
    setDeafened(newDeafened);
    webrtcManager.setDeafened(newDeafened);
    if (newDeafened) {
      setMuted(true);
    }
  };

  const handleVideoToggle = async () => {
    try {
      const newVideoEnabled = !videoEnabled;
      await webrtcManager.toggleVideo(newVideoEnabled);
      setVideoEnabled(newVideoEnabled);
    } catch (err) {
      console.error('Failed to toggle video:', err);
    }
  };

  const handleScreenShareToggle = async () => {
    try {
      if (screenSharing) {
        webrtcManager.stopScreenShare();
        setScreenSharing(false);
      } else {
        await webrtcManager.startScreenShare();
        setScreenSharing(true);
      }
    } catch (err) {
      console.error('Failed to toggle screen share:', err);
    }
  };

  const handleDisconnect = () => {
    leaveVoice();
    onClose();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 p-4 z-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              <div>
                <div className="text-sm font-medium text-white">{channelName}</div>
                <div className="text-xs text-gray-400">
                  {connected ? (
                    <span className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${
                        connectionQuality === 'good' ? 'bg-green-500' :
                        connectionQuality === 'poor' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`} />
                      {connectionQuality === 'good' ? 'Connected' :
                       connectionQuality === 'poor' ? 'Poor connection' :
                       'Disconnected'}
                    </span>
                  ) : 'Connecting...'}
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleDisconnect}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded text-red-500 text-sm">
            {error}
          </div>
        )}

        <div className="flex items-start gap-4">
          <div className="flex-1">
            <VoiceUserList
              users={Array.from(voiceUsers.values())}
              currentUserId={currentUserId}
            />
          </div>

          <VoiceControls
            muted={muted}
            deafened={deafened}
            videoEnabled={videoEnabled}
            screenSharing={screenSharing}
            onMuteToggle={handleMuteToggle}
            onDeafenToggle={handleDeafenToggle}
            onVideoToggle={handleVideoToggle}
            onScreenShareToggle={handleScreenShareToggle}
            onDisconnect={handleDisconnect}
          />
        </div>

        {/* Hidden video elements for WebRTC streams */}
        <div className="hidden">
          <video ref={localVideoRef} autoPlay muted playsInline />
          {Array.from(voiceUsers.keys()).map(userId => (
            <video
              key={userId}
              ref={el => {
                if (el) remoteVideosRef.current.set(userId, el);
              }}
              autoPlay
              playsInline
            />
          ))}
        </div>
      </div>
    </div>
  );
}
