import { useState, useRef, useEffect } from 'react';
import { useMessageStore } from '../stores/messageStore';
import { useChannelStore } from '../stores/channelStore';
import { socketService } from '../lib/socket';
import { uploadFile } from '../lib/files-api';
import { getChannelCommands } from '../lib/api/commands';
import { FilePreviewList } from './FilePreviewList';
import { SlashCommandPicker } from './SlashCommandPicker';
import { CommandExecutionModal } from './CommandExecutionModal';
import { GifPicker } from './GifPicker';
import { encryptionService } from '../lib/encryption';
import { Shield, AlertCircle, Smile } from 'lucide-react';
import { BotCommand, FILE_SIZE_LIMITS } from '@nexus/shared';
import api from '../lib/api';
import { MarkdownEditor } from './MarkdownEditor';

interface MessageInputProps {
  channelId: string;
  initialFiles?: File[];
  onFilesClear?: () => void;
}

interface FileWithPreview {
  file: File;
  id: string;
  preview?: string;
  progress?: number;
  error?: string;
}

export function MessageInput({ channelId, initialFiles = [], onFilesClear }: MessageInputProps) {
  const [content, setContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showCommandPicker, setShowCommandPicker] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [availableCommands, setAvailableCommands] = useState<BotCommand[]>([]);
  const [selectedCommand, setSelectedCommand] = useState<BotCommand | null>(null);
  const [slowmodeRemaining, setSlowmodeRemaining] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const { sendMessage } = useMessageStore();
  const { currentChannel } = useChannelStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isE2EEnabled = (currentChannel as any)?.e2eEnabled || false;

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        socketService.stopTyping(channelId);
      }
    };
  }, [channelId]);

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

  useEffect(() => {
    const checkSlowmode = async () => {
      if ((currentChannel as any)?.slowmode) {
        try {
          const response = await api.get(`/servers/channels/${channelId}/slowmode`);
          setSlowmodeRemaining(response.data.remainingSeconds || 0);
        } catch (error) {
          console.error('Failed to check slowmode:', error);
        }
      }
    };
    checkSlowmode();
  }, [channelId, (currentChannel as any)?.slowmode]);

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

    if (value.startsWith('/') && !value.includes(' ')) {
      const query = value.slice(1);
      setCommandQuery(query);
      setShowCommandPicker(true);
    } else {
      setShowCommandPicker(false);
    }
  };

  const generateFileId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const createFilePreview = (file: File): Promise<string | undefined> => {
    return new Promise((resolve) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = () => resolve(undefined);
        reader.readAsDataURL(file);
      } else {
        resolve(undefined);
      }
    });
  };

  const addFiles = async (files: File[]) => {
    setUploadError(null);

    // Validate file size
    const maxSize = FILE_SIZE_LIMITS.FREE_TIER;
    const oversizedFiles = files.filter(f => f.size > maxSize);
    if (oversizedFiles.length > 0) {
      setUploadError(`Some files are too large. Maximum size is ${maxSize / (1024 * 1024)}MB`);
      return;
    }

    // Check for executable files
    const executableExtensions = ['.exe', '.bat', '.cmd', '.sh', '.app', '.dmg', '.deb', '.rpm'];
    const dangerousFiles = files.filter(f =>
      executableExtensions.some(ext => f.name.toLowerCase().endsWith(ext))
    );
    if (dangerousFiles.length > 0) {
      setUploadError('Executable files are not allowed for security reasons');
      return;
    }

    const newFiles: FileWithPreview[] = [];
    for (const file of files) {
      const preview = await createFilePreview(file);
      newFiles.push({
        file,
        id: generateFileId(),
        preview,
      });
    }

    setSelectedFiles(prev => [...prev, ...newFiles]);
  };

  const handlePaste = async (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) {
          files.push(file);
        }
      }
    }

    if (files.length > 0) {
      e.preventDefault();
      await addFiles(files);
    }
  };

  useEffect(() => {
    // Add paste listener to the document for clipboard support
    const handleDocumentPaste = (e: Event) => {
      const target = e.target as HTMLElement;
      // Only handle paste if we're in the message input area
      if (target.closest('.markdown-editor') || target.closest('textarea')) {
        handlePaste(e as ClipboardEvent);
      }
    };

    document.addEventListener('paste', handleDocumentPaste);
    return () => {
      document.removeEventListener('paste', handleDocumentPaste);
    };
  }, []);

  // Handle initial files from drag and drop
  useEffect(() => {
    if (initialFiles.length > 0) {
      addFiles(initialFiles);
      onFilesClear?.();
    }
  }, [initialFiles]);

  const handleCommandSelect = (command: BotCommand) => {
    setShowCommandPicker(false);
    setSelectedCommand(command);
    setContent('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim() && selectedFiles.length === 0) return;
    if (slowmodeRemaining > 0) return;

    try {
      setIsUploading(true);
      setUploadError(null);

      let messageContent = content.trim() || (selectedFiles.length > 0 ? '📎 File attachment' : '');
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
          setUploadError('Failed to encrypt message. Sending unencrypted.');
        }
      }

      const message = await sendMessage(channelId, messageContent, encrypted, senderKeyId);

      // Upload all files
      if (selectedFiles.length > 0) {
        const uploadPromises = selectedFiles.map(async (fileItem) => {
          try {
            await uploadFile(channelId, fileItem.file, message.id);
          } catch (error: any) {
            console.error(`Failed to upload ${fileItem.file.name}:`, error);
            throw error;
          }
        });

        await Promise.all(uploadPromises);
      }

      setContent('');
      setSelectedFiles([]);
      setIsTyping(false);
      socketService.stopTyping(channelId);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if ((currentChannel as any)?.slowmode) {
        setSlowmodeRemaining((currentChannel as any).slowmode);
      }
    } catch (error: any) {
      if (error.response?.status === 429) {
        setSlowmodeRemaining(error.response.data.remainingSeconds || 0);
        setUploadError(`Slowmode active. Please wait ${error.response.data.remainingSeconds} seconds.`);
      } else {
        setUploadError(error.response?.data?.error || 'Failed to send message');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await addFiles(Array.from(files));
    }
  };

  const handleRemoveFile = (fileId: string) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== fileId));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleGifSelect = async (gifUrl: string) => {
    setShowGifPicker(false);

    if (slowmodeRemaining > 0) {
      setUploadError(`Slowmode active. Please wait ${slowmodeRemaining} seconds.`);
      return;
    }

    try {
      setIsUploading(true);
      setUploadError(null);

      // Send GIF URL as message content
      await sendMessage(channelId, gifUrl, false);

      if ((currentChannel as any)?.slowmode) {
        setSlowmodeRemaining((currentChannel as any).slowmode);
      }
    } catch (error: any) {
      if (error.response?.status === 429) {
        setSlowmodeRemaining(error.response.data.remainingSeconds || 0);
        setUploadError(`Slowmode active. Please wait ${error.response.data.remainingSeconds} seconds.`);
      } else {
        setUploadError(error.response?.data?.error || 'Failed to send GIF');
      }
    } finally {
      setIsUploading(false);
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

      {uploadError && (
        <div className="mb-2 flex items-center gap-2 p-2 bg-red-900/20 border border-red-500/50 rounded text-xs text-red-400">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{uploadError}</span>
          <button
            onClick={() => setUploadError(null)}
            className="ml-auto text-red-400 hover:text-red-300"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      <FilePreviewList
        files={selectedFiles}
        onRemove={handleRemoveFile}
      />

      {showCommandPicker && (
        <SlashCommandPicker
          commands={availableCommands}
          query={commandQuery}
          onSelect={handleCommandSelect}
          onClose={() => setShowCommandPicker(false)}
          position={{ top: 0, left: 0 }}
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

      {showGifPicker && (
        <GifPicker
          onSelect={handleGifSelect}
          onClose={() => setShowGifPicker(false)}
        />
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            disabled={isUploading}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="p-3 text-gray-400 hover:text-white transition-colors disabled:opacity-50 mt-1"
            title="Attach files (or paste/drag & drop)"
            aria-label="Attach files"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setShowGifPicker(true)}
            disabled={isUploading}
            className="p-3 text-gray-400 hover:text-white transition-colors disabled:opacity-50 mt-1"
            title="Send GIF"
            aria-label="Send GIF"
          >
            <Smile className="w-6 h-6" />
          </button>

          <div className="flex-1">
            <MarkdownEditor
              value={content}
              onChange={handleContentChange}
              onSubmit={() => !showCommandPicker && handleSubmit(new Event('submit') as any)}
              placeholder="Type a message or / for commands..."
              maxLength={2000}
              disabled={isUploading || slowmodeRemaining > 0}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isUploading || (!content.trim() && selectedFiles.length === 0) || slowmodeRemaining > 0}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? 'Sending...' : slowmodeRemaining > 0 ? `Wait ${slowmodeRemaining}s` : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
}
