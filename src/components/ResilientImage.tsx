import React, { useState } from 'react';
import { Utensils } from 'lucide-react';

interface ResilientImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = '',
  ...rest
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#641E2B]/15 via-[#EFE9DA] to-[#C8A45D]/20 text-[#641E2B] p-6 text-center ${className}`}
      >
        <Utensils className="w-7 h-7 text-[#C8A45D] mb-2" aria-hidden="true" />
        <span className="font-serif text-base font-medium text-[#171717]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
