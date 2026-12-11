import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { auth } from '../lib/firebase';
import { ResilientImage } from './ResilientImage';

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploaderField({ label, value, onChange }: ImageUploaderFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      await auth.authStateReady();
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('You must be signed in to upload images.');
      }
      const token = await currentUser.getIdToken();
      const formData = new FormData();
      formData.append('image', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Image upload failed.');
      }
      onChange(data.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#171717]">{label}</label>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/api/uploads/... or /src/assets/images/..."
          className="flex-1 w-full px-3.5 py-2.5 bg-[#F8F4EA] border border-[#C8A45D]/40 text-sm text-[#171717] focus:outline-none focus:border-[#641E2B]"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#171717] text-[#F8F4EA] text-xs font-semibold hover:bg-[#641E2B] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
        </button>
      </div>
      {uploadError && <p className="text-xs text-[#641E2B]">{uploadError}</p>}
      {value && (
        <div className="w-36 aspect-[4/3] border border-[#C8A45D]/35 overflow-hidden bg-[#EFE9DA]">
          <ResilientImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  );
}
