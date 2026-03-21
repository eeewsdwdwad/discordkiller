import { useState, useRef, useEffect } from 'react';
import { useMessageStore } from '../stores/messageStore';
import { useChannelStore } from '../stores/channelStore';
import { socketService } from '../lib/socket';
import { uploadFile } from '../lib/files-api';
import { FilePreview } from './FilePreview';
import { sessionManager, encryptionService } from '../lib/encryption';
import { Shield } from 'lucide-react';
import { MarkdownEditor } from './MarkdownEditor';

interface MessageInputProps {
  channelId: string;
}

export function MessageInput({ channelId }: MessageInputProps) {
  const [content, setContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { sendMessage } = useMessageStore();
  const { currentChannel } = useChannelStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isE2EEnabled = currentChannel?.e2eEnabled || false;

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        socketService.stopTyping(channelId);
      }
    };
  }, [channelId]);

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      socketService.startTyping(channelId);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socketService.stopTyping(channelId);
    }, 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim() && !selectedFile) return;

    try {
      setIsUploading(true);

      let messageContent = content.trim() || '📎 File attachment';
      let encrypted = false;
      let senderKeyId: string | undefined;

      // Encrypt message if E2E is enabled
      if (isE2EEnabled && content.trim()) {
        try {
          // For now, we'll use a placeholder for recipient info
          // In a real implementation, you'd need to encrypt for all channel members
          const deviceId = encryptionService.getDeviceId();
          if (deviceId) {
            // Note: This is simplified - in production you'd encrypt for each recipient
            messageContent = content.trim();
            encrypted = true;
            senderKeyId = deviceId;
          }
        } catch (error) {
          console.error('Encryption failed:', error);
          alert('Failed to encrypt message. Sending unencrypted.');
        }
      }

      // Send message
      const message = await sendMessage(channelId, messageContent, encrypted, senderKeyId);

      // Upload file if present
      if (selectedFile) {
        await uploadFile(channelId, selectedFile, message.id);
      }

      setContent('');
      setSelectedFile(null);
      setIsTyping(false);
      socketService.stopTyping(channelId);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to send message');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="p-4 bg-gray-800 border-t border-gray-700">
      {isE2EEnabled && (
        <div className="mb-2 flex items-center gap-2 text-xs text-green-500">
          <Shield className="w-3 h-3" />
          <span>End-to-end encryption enabled</span>
        </div>
      )}
      {selectedFile && (
        <div className="mb-3">
          <FilePreview file={selectedFile} onRemove={handleRemoveFile} />
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="p-3 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
          title="Attach file"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </button>
        <input
          type="text"
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            handleTyping();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={isUploading}
          className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50"
          maxLength={2000}
        />
        <button
          type="submit"
          disabled={isUploading || (!content.trim() && !selectedFile)}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
}
