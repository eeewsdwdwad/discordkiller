import { Lock } from 'lucide-react';

interface EncryptionBadgeProps {
  encrypted: boolean;
  className?: string;
}

export function EncryptionBadge({ encrypted, className = '' }: EncryptionBadgeProps) {
  if (!encrypted) return null;

  return (
    <div
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-green-500/10 text-green-500 ${className}`}
      title="End-to-end encrypted"
    >
      <Lock className="w-3 h-3" />
      <span>E2E</span>
    </div>
  );
}
