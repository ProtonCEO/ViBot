// UploadButton.tsx
'use client';

import { useRef } from 'react';

export default function UploadButton({ onUploadAction }: { onUploadAction: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload-image', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();

    if (data.secure_url) {
      onUploadAction(data.secure_url);
    } else {
      alert('Upload failed');
    }
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        ref={inputRef}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
      >
        Upload Image
      </button>
    </div>
  );
}
