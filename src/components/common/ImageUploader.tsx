import React, { useRef, useState } from 'react';
import { Camera, ImagePlus, X, Loader2 } from 'lucide-react';
import { uploadImage, StorageBucket } from '../../lib/storage';

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
  bucket?: StorageBucket;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChange,
  maxImages = 6,
  bucket = 'listing-images',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        if (images.length + newUrls.length >= maxImages) break;
        const file = files[i];
        const uploadedUrl = await uploadImage(file, bucket);
        newUrls.push(uploadedUrl);
      }
      onChange([...images, ...newUrls]);
    } catch (err) {
      console.error('Error uploading image:', err);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddUrl = () => {
    if (urlInput.trim() && images.length < maxImages) {
      onChange([...images, urlInput.trim()]);
      setUrlInput('');
      setShowUrlInput(false);
    }
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Grid of uploaded images */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {images.map((img, index) => (
          <div
            key={index}
            className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 group shadow-xs"
          >
            <img
              src={img}
              alt={`upload-${index}`}
              className="w-full h-full object-cover"
            />
            {index === 0 && (
              <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-brand-600 text-white text-[9px] font-bold">
                Cover
              </span>
            )}
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-rose-600 transition-colors"
              title="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        {/* Upload Trigger Button */}
        {images.length < maxImages && (
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="relative aspect-square rounded-2xl border-2 border-dashed border-slate-300 hover:border-brand-500 hover:bg-brand-50/50 flex flex-col items-center justify-center p-3 text-center transition-all group disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="w-6 h-6 text-brand-600 animate-spin" />
            ) : (
              <>
                <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                  <Camera className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-700 group-hover:text-brand-700">
                  Upload Photo
                </span>
                <span className="text-[10px] text-slate-400">Device camera / storage</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Alternative URL button */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span>{showUrlInput ? 'Hide URL Input' : 'Or paste direct image URL'}</span>
        </button>

        <span className="text-[11px] text-slate-400">
          {images.length}/{maxImages} photos
        </span>
      </div>

      {showUrlInput && (
        <div className="flex gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://..."
            className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="px-3 py-1.5 bg-brand-600 text-white text-xs font-bold rounded-lg hover:bg-brand-700 transition-colors"
          >
            Add
          </button>
        </div>
      )}
    </div>
  );
};
