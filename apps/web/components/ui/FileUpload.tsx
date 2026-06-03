'use client';
import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { clsx } from 'clsx';

interface FileUploadProps {
  accept?: string;
  onChange: (file: File) => void;
  label?: string;
  className?: string;
}

export function FileUpload({ accept, onChange, label = 'Click to upload or drag and drop', className }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors',
        className
      )}
      onClick={() => inputRef.current?.click()}
      onDrop={(e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) onChange(file);
      }}
      onDragOver={(e) => e.preventDefault()}
    >
      <Upload className="mb-2 text-gray-400" size={24} />
      <p className="text-sm text-gray-500">{label}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onChange(f); }}
      />
    </div>
  );
}
