import { Modal, Button } from '../components';

interface NSFWWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
  channelName: string;
}

export function NSFWWarningModal({ isOpen, onClose, onAccept, channelName }: NSFWWarningModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="NSFW Content Warning">
      <div className="space-y-4">
        <div className="p-4 bg-red-500/10 border border-red-500 rounded-lg">
          <p className="text-sm text-red-500 font-semibold mb-2">
            🔞 Age-Restricted Content
          </p>
          <p className="text-sm text-gray-300">
            The channel <span className="font-semibold">#{channelName}</span> may contain content that is not suitable for all audiences.
          </p>
        </div>

        <div className="text-sm text-gray-400 space-y-2">
          <p>By continuing, you confirm that:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>You are 18 years of age or older</li>
            <li>You understand this channel may contain mature content</li>
            <li>You accept responsibility for viewing this content</li>
          </ul>
        </div>

        <div className="flex gap-3">
          <Button onClick={onAccept} fullWidth>
            I Understand, Continue
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Go Back
          </Button>
        </div>
      </div>
    </Modal>
  );
}
