import { useState } from 'react';
import ResponsiveImage from './ResponsiveImage';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  sizes?: string;
  priority?: boolean; // Per immagini critiche above-the-fold
}

const OptimizedImage = ({
  src,
  alt,
  className = '',
  style,
  sizes = '100vw',
  priority = false
}: OptimizedImageProps) => {
  const [hasError, setHasError] = useState(false);
  const handleError = () => {
    setHasError(true);
  };

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={style}
    >
      {/* Immagine principale */}
      {!hasError && (
        <ResponsiveImage
          key={src}
          src={src}
          sizes={sizes}
          priority={priority}
          alt={alt}
          onError={handleError}
          className="w-full h-full object-cover transition-all duration-500 ease-out"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      )}

      {/* Fallback per errori */}
      {hasError && (
        <div className="absolute inset-0 bg-slate-200 flex items-center justify-center">
          <span className="text-slate-500 text-sm">Immagine non disponibile</span>
        </div>
      )}
    </div>
  );
};

export default OptimizedImage;
