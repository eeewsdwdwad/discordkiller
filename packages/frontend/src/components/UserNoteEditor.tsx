import React, { useState, useEffect } from 'react';
import { Save, X, StickyNote } from 'lucide-react';
import { notesApi } from '../lib/notes-api';

interface UserNoteEditorProps {
  targetUserId: string;
  targetUsername: string;
  onClose?: () => void;
}

export const UserNoteEditor: React.FC<UserNoteEditorProps> = ({
  targetUserId,
  targetUsername,
  onClose,
}) => {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasExistingNote, setHasExistingNote] = useState(false);

  useEffect(() => {
    loadNote();
  }, [targetUserId]);

  const loadNote = async () => {
    try {
      setLoading(true);
      const existingNote = await notesApi.getUserNote(targetUserId);
      if (existingNote) {
        setNote(existingNote.note);
        setHasExistingNote(true);
      }
    } catch (err) {
      console.error('Failed to load note:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!note.trim()) {
      setError('Note cannot be empty');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await notesApi.upsertUserNote(targetUserId, note.trim());
      setHasExistingNote(true);
      if (onClose) onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!hasExistingNote) return;

    try {
      setSaving(true);
      setError(null);
      await notesApi.deleteUserNote(targetUserId);
      setNote('');
      setHasExistingNote(false);
      if (onClose) onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete note');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 text-center text-gray-500">
        Loading note...
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
        <StickyNote className="w-4 h-4" />
        <span>Note for {targetUsername}</span>
      </div>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Add a private note about this user..."
        className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                   bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                   focus:ring-2 focus:ring-blue-500 focus:border-transparent
                   resize-none"
        maxLength={10000}
      />

      {error && (
        <div className="text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-500">
          {note.length} / 10000 characters
        </div>
        <div className="flex gap-2">
          {hasExistingNote && (
            <button
              onClick={handleDelete}
              disabled={saving}
              className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 dark:text-red-400
                       hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors
                       disabled:opacity-50"
            >
              Delete
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={saving || !note.trim()}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white
                     rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Note'}
          </button>
        </div>
      </div>
    </div>
  );
};
