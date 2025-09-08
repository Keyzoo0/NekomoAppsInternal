import { useState, useCallback } from 'react';

interface CacheEntry {
  url: string;
  timestamp: number;
  blob?: Blob;
}

class ImageCache {
  private cache = new Map<string, CacheEntry>();
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  async getImage(key: string, fetchUrl: () => Promise<string>): Promise<string> {
    const cached = this.cache.get(key);
    
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_DURATION) {
      if (cached.blob) {
        return URL.createObjectURL(cached.blob);
      }
      return cached.url;
    }

    try {
      const url = await fetchUrl();
      const response = await fetch(url);
      const blob = await response.blob();
      
      this.cache.set(key, {
        url,
        timestamp: Date.now(),
        blob
      });
      
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error(`Failed to cache image for key ${key}:`, error);
      
      // Fallback: try to get URL without caching blob
      const url = await fetchUrl();
      this.cache.set(key, {
        url,
        timestamp: Date.now()
      });
      return url;
    }
  }

  clearCache() {
    this.cache.forEach(entry => {
      if (entry.blob) {
        URL.revokeObjectURL(URL.createObjectURL(entry.blob));
      }
    });
    this.cache.clear();
  }

  getCacheSize() {
    return this.cache.size;
  }
}

const imageCache = new ImageCache();

export const useImageCache = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadImage = useCallback(async (key: string, fetchUrl: () => Promise<string>): Promise<string> => {
    setLoading(true);
    setError(null);
    
    try {
      const imageUrl = await imageCache.getImage(key, fetchUrl);
      return imageUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load image';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearCache = useCallback(() => {
    imageCache.clearCache();
  }, []);

  const getCacheSize = useCallback(() => {
    return imageCache.getCacheSize();
  }, []);

  return {
    loadImage,
    loading,
    error,
    clearCache,
    getCacheSize
  };
};