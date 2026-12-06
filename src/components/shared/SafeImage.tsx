import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTone?: 'ivory' | 'plum';
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTone = 'ivory',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-6 text-center ${
          fallbackTone === 'plum'
            ? 'bg-gradient-to-br from-[#2B102E] via-[#1C0A1E] to-[#3B1537] text-[#F5E8FA]'
            : 'bg-gradient-to-br from-[#F4EFE8] via-[#EAE2D6] to-[#DFD4C4] text-[#292524]'
        } ${className}`}
      >
        <Sparkles className="w-6 h-6 opacity-60 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium opacity-75 max-w-[180px] truncate">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
