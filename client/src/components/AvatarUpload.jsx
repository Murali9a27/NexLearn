'use client';

import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Camera, Trash2 } from 'lucide-react';
import { userApi } from '@/lib/user-api';
import { getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import Avatar from './Avatar';

const MAX_BYTES = 2 * 1024 * 1024; // 2MB
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function AvatarUpload() {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const { user, setUser } = useAuthStore();

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // reset so picking same file again triggers change
    if (!file) return;

    if (!ACCEPTED.includes(file.type)) {
      toast.error('Use JPG, PNG, WebP, or GIF');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error('Image too large (max 2MB)');
      return;
    }

    setUploading(true);
    try {
      const res = await userApi.uploadAvatar(file);
      setUser(res.data.data.user);
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (!user?.avatar?.url) return;
    if (!confirm('Remove your avatar?')) return;
    setRemoving(true);
    try {
      const res = await userApi.deleteAvatar();
      setUser(res.data.data.user);
      toast.success('Avatar removed');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="flex items-center gap-5">
      <div className="relative">
        <Avatar user={user} size="xl" />
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(',')}
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Camera className="h-4 w-4" />
          {user?.avatar?.url ? 'Change photo' : 'Upload photo'}
        </button>

        {user?.avatar?.url && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={removing}
            className="btn-ghost inline-flex items-center gap-2 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </button>
        )}

        <p className="text-xs text-neutral-500">JPG, PNG, WebP, or GIF · max 2MB</p>
      </div>
    </div>
  );
}
