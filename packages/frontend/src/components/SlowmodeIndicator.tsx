import { useState, useRef, useEffect } from 'react';

interface SlowmodeIndicatorProps {
  slowmode: number;
  remainingSeconds: number;
  onCountdownComplete?: () => void;
}

export function SlowmodeIndicator({ slowmode, remainingSeconds: initialRemaining, onCountdownComplete }: SlowmodeIndicatorProps) {
  const [remaining, setRemaining] = useState(initialRemaining);
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    setRemaining(initialRemaining);

    if (initialRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            onCountdownComplete?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [initialRemaining, onCountdownComplete]);

  if (remaining <= 0) return null;

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-sm text-yellow-400">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>Slowmode: {formatTime(remaining)}</span>
    </div>
  );
}
