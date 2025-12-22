import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';

interface PhotoInputProps {
  label: string;
  imageSrc: string | null;
  onChange: (base64: string | null) => void;
  required?: boolean;
}

export const PhotoInput: React.FC<PhotoInputProps> = ({ label, imageSrc, onChange, required }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    onChange(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      
      {!imageSrc ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-forest-400 hover:bg-forest-50 transition-colors h-32"
        >
          <Camera className="w-8 h-8 mb-2" />
          <span className="text-xs">點擊拍攝或上傳</span>
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden border border-gray-200 h-48 bg-black">
          <img src={imageSrc} alt="Preview" className="w-full h-full object-contain" />
          <button
            onClick={clearImage}
            className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-red-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};