import React, { useState, useEffect } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';

interface Emoji {
  id: string;
  name: string;
  imageUrl: string;
  animated: boolean;
  serverId?: string;
  userId?: string;
}

interface EmojiManagementProps {
  serverId: string;
  isAdmin: boolean;
}

export const EmojiManagement: React.FC<EmojiManagementProps> = ({ serverId, isAdmin }) => {
  const [emojis, setEmojis] = useState<Emoji[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [emojiName, setEmojiName] = useState('');

  useEffect(() => {
    fetchEmojis();
  }, [serverId]);

  const fetchEmojis = async () => {
    try {
      const response = await fetch(`/api/servers/${serverId}/emojis`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setEmojis(data);
      }
    } catch (error) {
      console.error('Failed to fetch emojis:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !emojiName.trim()) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', emojiName.trim());

    try {
      const response = await fetch(`/api/servers/${serverId}/emojis`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (response.ok) {
        const newEmoji = await response.json();
        setEmojis([...emojis, newEmoji]);
        setEmojiName('');
        e.target.value = '';
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to upload emoji');
      }
    } catch (error) {
      console.error('Failed to upload emoji:', error);
      alert('Failed to upload emoji');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (emojiId: string) => {
    if (!confirm('Are you sure you want to delete this emoji?')) return;

    try {
      const response = await fetch(`/api/emojis/${emojiId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        setEmojis(emojis.filter(e => e.id !== emojiId));
      }
    } catch (error) {
      console.error('Failed to delete emoji:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Server Emojis</h2>

      {isAdmin && (
        <div className="mb-6 p-4 bg-gray-800 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Upload New Emoji</h3>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Emoji name (e.g., happy)"
              value={emojiName}
              onChange={(e) => setEmojiName(e.target.value)}
              className="flex-1 px-4 py-2 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxLength={32}
            />
            <label className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer flex items-center gap-2">
              {uploading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Upload className="w-5 h-5" />
              )}
              <span>Upload</span>
              <input
                type="file"
                accept="image/png,image/gif,image/apng"
                onChange={handleUpload}
                disabled={uploading || !emojiName.trim()}
                className="hidden"
              />
            </label>
          </div>
          <p className="text-sm text-gray-400 mt-2">
            Supported formats: PNG, GIF, APNG. Max size: 256KB (static), 512KB (animated)
          </p>
        </div>
      )}

      <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
        {emojis.map((emoji) => (
          <div
            key={emoji.id}
            className="relative group bg-gray-800 rounded-lg p-3 hover:bg-gray-700 transition-colors"
          >
            <img
              src={emoji.imageUrl}
              alt={emoji.name}
              className="w-full h-16 object-contain"
            />
            <p className="text-xs text-center mt-2 truncate">:{emoji.name}:</p>
            {isAdmin && (
              <button
                onClick={() => handleDelete(emoji.id)}
                className="absolute top-1 right-1 p-1 bg-red-600 rounded opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {emojis.length === 0 && (
        <div className="text-center text-gray-400 py-12">
          No custom emojis yet. {isAdmin && 'Upload one to get started!'}
        </div>
      )}
    </div>
  );
};
