import { useState } from 'react';
import Modal from './Modal';
import { useDiscoveryStore } from '../stores/discoveryStore';

interface ServerSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
  serverName: string;
}

const CATEGORIES = [
  'Gaming',
  'Technology',
  'Education',
  'Entertainment',
  'Music',
  'Art',
  'Science',
  'Community',
  'Other',
];

export function ServerSubmissionModal({
  isOpen,
  onClose,
  serverId,
  serverName,
}: ServerSubmissionModalProps) {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Community');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [banner, setBanner] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { submitServer } = useDiscoveryStore();

  const handleAddTag = () => {
    if (tagInput.trim() && tags.length < 10 && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (description.length < 10) {
      alert('Description must be at least 10 characters');
      return;
    }

    if (tags.length === 0) {
      alert('Please add at least one tag');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitServer({
        serverId,
        description,
        category,
        tags,
        banner: banner || undefined,
      });
      alert('Server submitted to discovery!');
      onClose();
    } catch (error: any) {
      console.error('Failed to submit server:', error);
      alert(error.response?.data?.error || 'Failed to submit server');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Submit ${serverName} to Discovery`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Description *
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your server (10-500 characters)"
            className="w-full px-4 py-2 bg-background-tertiary text-text-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows={4}
            maxLength={500}
            required
          />
          <p className="text-xs text-text-secondary mt-1">
            {description.length}/500 characters
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 bg-background-tertiary text-text-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            required
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Tags * (1-10)
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
              placeholder="Add a tag"
              className="flex-1 px-4 py-2 bg-background-tertiary text-text-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              maxLength={20}
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
              disabled={tags.length >= 10}
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-background-tertiary text-text-primary rounded-full text-sm flex items-center gap-2"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="text-red-400 hover:text-red-300"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Banner URL (optional)
          </label>
          <input
            type="url"
            value={banner}
            onChange={(e) => setBanner(e.target.value)}
            placeholder="https://example.com/banner.jpg"
            className="w-full px-4 py-2 bg-background-tertiary text-text-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-background-tertiary hover:bg-background-tertiary/80 text-text-primary rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || description.length < 10 || tags.length === 0}
            className="flex-1 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
