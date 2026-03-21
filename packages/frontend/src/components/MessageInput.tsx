import { useState, useRef, useEffect } from 'react';
import { useMessageStore } from '../stores/messageStore';
import { useChannelStore } from '../stores/channelStore';
import { socketService } from '../lib/socket';
import { uploadFile } from '../lib/files-api';
import { getChannelCommands } from '../lib/api/commands';
import { FilePreview } from './FilePreview';
import { SlashCommandPicker } from './SlashCommandPicker';
import { CommandExecutionModal } from './CommandExecutionModal';
import { SlowmodeIndicator } from './SlowmodeIndicator';
import { encryptionService } from '../lib/encryption';
import { Shield } from 'lucide-react';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { BotCommand } from '@nexus/shared';
import api from '../lib/api';

interface MessageInputProps {
  channelId: string;
}

export function MessageInput({ channelId }: MessageInputProps) {
  const [content, setContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showCommandPicker, setShowCommandPicker] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [availableCommands, setAvailableCommands] = useState<BotCommand[]>([]);
  const [selectedCommand, setSelectedCommand] = useState<BotCommand | null>(null);
  const [pickerPosition, setPickerPosition] = useState({ top: 0, left: 0 });
  const [slowmodeRemaining, setSlowmodeRemaining] = useState(0);
  const { sendMessage } = useMessageStore();
  const { currentChannel } = useChannelStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  const isE2EEnabled = currentChannel?.e2eEnabled || false;

  const applyFormatting = (prefix: string, suffix: string) => {
    const input = textInputRef.current;
    if (!input) return;

    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
    const selectedText = content.substring(start, end);

    const newContent =
      content.substring(0, start) +
      prefix + selectedText + suffix +
      content.substring(end);

    setContent(newContent);

    setTimeout(() => {
      const newPosition = start + prefix.length + selectedText.length;
      input.setSelectionRange(newPosition, newPosition);
      input.focus();
    }, 0);
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        socketService.stopTyping(channelId);
      }
    };
  }, [channelId]);

  // Load available commands when channel changes
  useEffect(() => {
    const loadCommands = async () => {
      try {
        const commands = await getChannelCommands(channelId);
        setAvailableCommands(commands);
      } catch (error) {
        console.error('Failed to load commands:', error);
      }
    };
    loadCommands();
  }, [channelId]);

  // Check slowmode status
  useEffect(() => {
    const checkSlowmode = async () => {
      if (currentChannel?.slowmode) {
        try {
          const response = await api.get(`/servers/channels/${channelId}/slowmode`);
          setSlowmodeRemaining(response.data.remainingSeconds || 0);
        } catch (error) {
          console.error('Failed to check slowmode:', error);
        }
      }
    };
    checkSlowmode();
  }, [channelId, currentChannel?.slowmode]);

  // Check slowmode status
  useEffect(() => {
    const checkSlowmode = async () => {
      if (currentChannel?.slowmode) {
        try {
          const response = await api.get(`/servers/channels/${channelId}/slowmode`);
          setSlowmodeRemaining(response.data.remainingSeconds || 0);
        } catch (error) {
          console.error('Failed to check slowmode:', error);
        }
      }
    };
    checkSlowmode();
  }, [channelId, currentChannel?.slowmode]);

  useKeyboardShortcuts({
    'format-bold': () => applyFormatting('**', '**'),
    'format-italic': () => applyFormatting('*', '*'),
    'format-underline': () => applyFormatting('__', '__'),
    'send-message': (e) => {
      if (textInputRef.current === document.activeElement && !showCommandPicker) {
        handleSubmit(e as any);
      }
    },
  }, { context: 'message-input' });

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

  const handleContentChange = (value: string) => {
    setContent(value);
    handleTyping();

    // Detect slash command
    if (value.startsWith('/') && !value.includes(' ')) {
      const query = value.slice(1);
      setCommandQuery(query);
      setShowCommandPicker(true);

      // Calculate picker position
      if (textInputRef.current) {
        const rect = textInputRef.current.getBoundingClientRect();
        setPickerPosition({
          top: window.innerHeight - rect.top + 10,
          left: rect.left,
        });
      }
    } else {
      setShowCommandPicker(false);
    }
  };

  const handleCommandSelect = (command: BotCommand) => {
    setShowCommandPicker(false);
    setSelectedCommand(command);
    setContent('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim() && !selectedFile) return;
    if (slowmodeRemaining > 0) return;

    try {
      setIsUploading(true);

      let messageContent = content.trim() || '📎 File attachment';
      let encrypted = false;
      let senderKeyId: string | undefined;

      if (isE2EEnabled && content.trim()) {
        try {
          const deviceId = encryptionService.getDeviceId();
          if (deviceId) {
            messageContent = content.trim();
            encrypted = true;
            senderKeyId = deviceId;
          }
        } catch (error) {
          console.error('Encryption failed:', error);
          alert('Failed to encrypt message. Sending unencrypted.');
        }
      }

      const message = await sendMessage(channelId, messageContent, encrypted, senderKeyId);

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

      // Set slowmode countdown after successful send
      if (currentChannel?.slowmode) {
        setSlowmodeRemaining(currentChannel.slowmode);
      }
    } catch (error: any) {
      if (error.response?.status === 429) {
        setSlowmodeRemaining(error.response.data.remainingSeconds || 0);
        alert(`Slowmode active. Please wait ${error.response.data.remainingSeconds} seconds.`);
      } else {
        alert(error.response?.data?.error || 'Failed to send message');
      }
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
    if (e.key === 'Enter' && !e.shiftKey && !showCommandPicker) {
      e.preventDefault();
      handleSubmit(e);
    } else if (e.key === 'Escape' && showCommandPicker) {
      setShowCommandPicker(false);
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

      {showCommandPicker && (
        <SlashCommandPicker
          commands={availableCommands}
          query={commandQuery}
          onSelect={handleCommandSelect}
          onClose={() => setShowCommandPicker(false)}
          position={pickerPosition}
        />
      )}

      {selectedCommand && (
        <CommandExecutionModal
          command={selectedCommand}
          channelId={channelId}
          onClose={() => setSelectedCommand(null)}
          onSuccess={() => {
            setSelectedCommand(null);
          }}
        />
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
          ref={textInputRef}
          type="text"
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message or / for commands..."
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
