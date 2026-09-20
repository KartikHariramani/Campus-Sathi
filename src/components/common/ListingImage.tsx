import React, { useState } from 'react';
import { ImageOff, Sparkles } from 'lucide-react';

interface ListingImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  aspectRatio?: string;
}

export const ListingImage: React.FC<ListingImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  aspectRatio,
}) => {
  const [imageError, setImageError] = useState(false);

  if (src && !imageError) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setImageError(true)}
        className={className}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`w-full h-full min-h-[140px] bg-slate-100 flex flex-col items-center justify-center text-slate-400 p-4 select-none ${
        aspectRatio || ''
      }`}
    >
      <div className="w-10 h-10 rounded-full bg-slate-200/80 flex items-center justify-center mb-1.5 text-slate-400">
        <ImageOff className="w-5 h-5" />
      </div>
      <span className="text-[11px] font-semibold text-slate-500">No Image Uploaded</span>
      <span className="text-[9px] text-slate-400">Campus Sathi Verified</span>
    </div>
  );
};
