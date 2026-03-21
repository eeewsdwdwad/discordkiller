import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { Modal, ProfileEditor, UserProfileDisplay } from '../components';

export function ProfilePage() {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-400">Please log in to view your profile</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">My Profile</h1>
        <button
          onClick={() => setIsEditing(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Edit Profile
        </button>
      </div>

      <UserProfileDisplay user={user} showEmail email={user.email} />

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Profile"
      >
        <ProfileEditor onClose={() => setIsEditing(false)} />
      </Modal>
    </div>
  );
}
