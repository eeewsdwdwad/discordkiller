import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { createPortal } from 'react-dom';

interface DeleteMessageModalProps {
  isOpen: boolean;
  messageContent: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export const DeleteMessageModal = ({
  isOpen,
  messageContent,
  onClose,
  onConfirm,
}: DeleteMessageModalProps) => {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isDeleting) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, isDeleting, onClose]);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      // Error handling is done in parent
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[1300] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 animate-[fade-in_150ms_ease-out]"
        onClick={!isDeleting ? onClose : undefined}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className="relative bg-gray-800 rounded-lg shadow-xl w-full max-w-md animate-[modal-enter_200ms_ease-out]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-700">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <h2 id="delete-modal-title" className="text-lg font-semibold text-white flex-1">
            Delete Message
          </h2>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="text-gray-400 hover:text-white transition-colors disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-gray-300 mb-3">
            Are you sure you want to delete this message? This action cannot be undone.
          </p>

          {/* Message Preview */}
          <div className="bg-gray-900/50 border border-gray-700 rounded p-3 mb-4">
            <p className="text-sm text-gray-400 mb-1">Message:</p>
            <p className="text-sm text-gray-200 line-clamp-3 break-words">
              {messageContent}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-4 bg-gray-900/30">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 px-4 py-2 text-white bg-gray-700 hover:bg-gray-600 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
