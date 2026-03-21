import { Pin } from 'lucide-react';

interface MessagePinIndicatorProps {
  isPinned: boolean;
}

export default function MessagePinIndicator({ isPinned }: MessagePinIndicatorProps) {
  if (!isPinned) return null;

  return (
    <div className="flex items-center gap-1 text-xs text-indigo-400 mt-1">
      <Pin className="w-3 h-3" />
      <span>Pinned</span>
    </div>
  );
}
