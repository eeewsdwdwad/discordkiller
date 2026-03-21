import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { Modal, ProfileEditor, UserProfileDisplay } from '../components';

export function ProfilePage() {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-primary">
        <p className="text-text-secondary">Please log in to view your profile</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-background-primary min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-text-primary">My Profile</h1>
        <button
          onClick={() => setIsEditing(true)}
          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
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
