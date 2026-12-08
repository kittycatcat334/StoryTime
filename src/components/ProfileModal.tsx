import { useState } from 'react';
import { X } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { STORY_BOUNDS } from '../lib/validation';

interface ProfileModalProps {
  onClose: () => void;
}

export function ProfileModal({ onClose }: ProfileModalProps) {
  const { profile, updatePenNameProfile } = useFirebase();
  const [penName, setPenName] = useState(profile?.penName || profile?.displayName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePenNameProfile(penName, bio);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="bg-white border border-stone-200 rounded-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-stone-100 mb-5">
          <h2 id="profile-modal-title" className="font-serif text-xl font-semibold text-stone-900">
            Writer Profile & Pen Name
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="pen-name-input" className="block text-xs font-medium text-stone-700 mb-1.5">
              Default Public Byline
            </label>
            <input
              id="pen-name-input"
              type="text"
              maxLength={STORY_BOUNDS.penNameMax}
              value={penName}
              onChange={(e) => setPenName(e.target.value)}
              placeholder="Your preferred pen name"
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="bio-input" className="block text-xs font-medium text-stone-700 mb-1.5">
              Short Writer Bio (Private to your profile)
            </label>
            <textarea
              id="bio-input"
              rows={3}
              maxLength={STORY_BOUNDS.bioMax}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Where you write from, genres you love..."
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:border-[#1E3A8A] focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172554] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  );
}
