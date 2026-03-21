import { useState } from 'react';
import { Modal, Button } from '../components';

interface AgeVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (dateOfBirth: Date) => Promise<void>;
}

export function AgeVerificationModal({ isOpen, onClose, onVerify }: AgeVerificationModalProps) {
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!dateOfBirth) {
      setError('Please enter your date of birth');
      return;
    }

    const dob = new Date(dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    if (age < 18) {
      setError('You must be 18 or older to access NSFW channels');
      return;
    }

    setIsLoading(true);
    try {
      await onVerify(dob);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to verify age');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Age Verification Required">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-yellow-500/10 border border-yellow-500 rounded-lg">
          <p className="text-sm text-yellow-500">
            ⚠️ This channel contains age-restricted content. You must be 18 or older to access it.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Date of Birth
          </label>
          <input
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            required
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={isLoading} fullWidth>
            {isLoading ? 'Verifying...' : 'Verify Age'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
