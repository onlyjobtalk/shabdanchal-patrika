import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'शब्दांचल',
  fallbackSubtitle = 'शोध ई-पत्रिका',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(!src);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1A3250] via-[#223F63] to-[#152840] text-[#F9F9F6] p-8 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="border border-[#F9F9F6]/25 px-6 py-8 flex flex-col items-center gap-3 w-full max-w-[240px]">
          <BookOpen className="w-6 h-6 text-[#D8C7A0]" strokeWidth={1.5} />
          <span className="font-display text-2xl tracking-wide leading-tight">
            {fallbackTitle}
          </span>
          <span className="w-8 h-px bg-[#D8C7A0]/60" />
          <span className="text-xs text-[#E4E8EE] tracking-wide">
            {fallbackSubtitle}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
}
