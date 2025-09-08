import { useState, useEffect } from 'react';
import { useImageCache } from '../hooks/useImageCache';

interface CachedImageProps {
  cacheKey: string;
  fetchUrl: () => Promise<string>;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
}

export const CachedImage = ({
  cacheKey,
  fetchUrl,
  alt,
  className = '',
  fallbackSrc,
  onLoad,
  onError
}: CachedImageProps) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const { loadImage } = useImageCache();

  useEffect(() => {
    let mounted = true;
    
    const loadCachedImage = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        
        const url = await loadImage(cacheKey, fetchUrl);
        
        if (mounted) {
          setImageUrl(url);
          setIsLoading(false);
          onLoad?.();
        }
      } catch (error) {
        if (mounted) {
          console.error('CachedImage error:', error);
          setHasError(true);
          setIsLoading(false);
          onError?.(error instanceof Error ? error : new Error('Failed to load image'));
        }
      }
    };

    loadCachedImage();

    return () => {
      mounted = false;
    };
  }, [cacheKey, fetchUrl, loadImage, onLoad, onError]);

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400 mx-auto mb-2"></div>
          <p className="text-sm text-gray-500">Loading image...</p>
        </div>
      </div>
    );
  }

  if (hasError || !imageUrl) {
    if (fallbackSrc) {
      return (
        <img
          src={fallbackSrc}
          alt={alt}
          className={className}
          onError={() => console.warn('Fallback image also failed to load')}
        />
      );
    }
    
    return (
      <div className={`flex items-center justify-center bg-gray-100 ${className}`}>
        <div className="text-center text-gray-400">
          <div className="text-4xl mb-2">🐱</div>
          <p className="text-sm">Image unavailable</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      className={className}
      onLoad={() => console.log(`✅ CachedImage loaded: ${cacheKey}`)}
      onError={(e) => {
        console.error(`❌ CachedImage failed to display: ${cacheKey}`, e);
        setHasError(true);
      }}
    />
  );
};