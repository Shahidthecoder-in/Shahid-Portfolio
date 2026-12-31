import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface-subtle p-6 text-center text-ink-muted ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="mb-3 h-6 w-6 text-accent/70" aria-hidden="true" />
        {fallbackTitle ? (
          <p className="font-display text-sm font-semibold text-ink">{fallbackTitle}</p>
        ) : null}
        {fallbackSubtitle ? (
          <p className="mt-1 text-xs text-ink-muted">{fallbackSubtitle}</p>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
