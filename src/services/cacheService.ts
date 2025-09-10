/**
 * Comprehensive Cache Service for Dashboard Performance Optimization
 * Handles SessionStorage, data validation, and cache invalidation
 */

export interface CacheItem<T> {
  data: T;
  timestamp: number;
  version: string;
  userId?: string;
}

export interface CacheConfig {
  maxAge: number; // in milliseconds
  version: string;
  forceRefresh?: boolean;
}

// Default cache configurations
const DEFAULT_CONFIGS = {
  userData: { maxAge: 30 * 60 * 1000, version: '1.0' }, // 30 minutes
  dailyTracker: { maxAge: 5 * 60 * 1000, version: '1.0' }, // 5 minutes
  quizStatus: { maxAge: 2 * 60 * 1000, version: '1.0' }, // 2 minutes
  gameStatus: { maxAge: 2 * 60 * 1000, version: '1.0' }, // 2 minutes
  allTimePoints: { maxAge: 10 * 60 * 1000, version: '1.0' }, // 10 minutes
  assets: { maxAge: 60 * 60 * 1000, version: '1.0' }, // 1 hour
  motivationalQuotes: { maxAge: 24 * 60 * 60 * 1000, version: '1.0' } // 24 hours
};

class CacheService {
  private prefix = 'nekomo_cache_';

  /**
   * Store data in cache with metadata
   */
  set<T>(key: string, data: T, config?: Partial<CacheConfig>, userId?: string): boolean {
    try {
      const defaultConfig = DEFAULT_CONFIGS[key as keyof typeof DEFAULT_CONFIGS] || 
        { maxAge: 5 * 60 * 1000, version: '1.0' };
      
      const finalConfig = { ...defaultConfig, ...config };
      
      const cacheItem: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        version: finalConfig.version,
        userId: userId
      };

      const cacheKey = this.getCacheKey(key, userId);
      sessionStorage.setItem(cacheKey, JSON.stringify(cacheItem));
      
      console.log(`🔧 Cache SET: ${key} (${userId || 'global'})`);
      return true;
    } catch (error) {
      console.error(`❌ Cache SET error for ${key}:`, error);
      return false;
    }
  }

  /**
   * Retrieve data from cache with validation
   */
  get<T>(key: string, config?: Partial<CacheConfig>, userId?: string): T | null {
    try {
      const cacheKey = this.getCacheKey(key, userId);
      const cached = sessionStorage.getItem(cacheKey);
      
      if (!cached) {
        console.log(`🔧 Cache MISS: ${key} (${userId || 'global'})`);
        return null;
      }

      const cacheItem: CacheItem<T> = JSON.parse(cached);
      const defaultConfig = DEFAULT_CONFIGS[key as keyof typeof DEFAULT_CONFIGS] || 
        { maxAge: 5 * 60 * 1000, version: '1.0' };
      
      const finalConfig = { ...defaultConfig, ...config };

      // Check if cache is expired
      const isExpired = Date.now() - cacheItem.timestamp > finalConfig.maxAge;
      if (isExpired) {
        console.log(`🔧 Cache EXPIRED: ${key} (${userId || 'global'})`);
        this.delete(key, userId);
        return null;
      }

      // Check version compatibility
      if (cacheItem.version !== finalConfig.version) {
        console.log(`🔧 Cache VERSION_MISMATCH: ${key} (${userId || 'global'})`);
        this.delete(key, userId);
        return null;
      }

      // Check user ownership
      if (userId && cacheItem.userId !== userId) {
        console.log(`🔧 Cache USER_MISMATCH: ${key} (${userId || 'global'})`);
        this.delete(key, userId);
        return null;
      }

      // Check force refresh
      if (finalConfig.forceRefresh) {
        console.log(`🔧 Cache FORCE_REFRESH: ${key} (${userId || 'global'})`);
        this.delete(key, userId);
        return null;
      }

      console.log(`✅ Cache HIT: ${key} (${userId || 'global'})`);
      return cacheItem.data;
    } catch (error) {
      console.error(`❌ Cache GET error for ${key}:`, error);
      return null;
    }
  }

  /**
   * Delete specific cache entry
   */
  delete(key: string, userId?: string): boolean {
    try {
      const cacheKey = this.getCacheKey(key, userId);
      sessionStorage.removeItem(cacheKey);
      console.log(`🔧 Cache DELETE: ${key} (${userId || 'global'})`);
      return true;
    } catch (error) {
      console.error(`❌ Cache DELETE error for ${key}:`, error);
      return false;
    }
  }

  /**
   * Clear all user-specific cache
   */
  clearUserCache(userId: string): void {
    try {
      const keys = this.getAllCacheKeys();
      let cleared = 0;
      
      keys.forEach(fullKey => {
        if (fullKey.includes(`_user_${userId}_`)) {
          sessionStorage.removeItem(fullKey);
          cleared++;
        }
      });
      
      console.log(`🔧 Cache CLEAR_USER: ${userId} (${cleared} items)`);
    } catch (error) {
      console.error(`❌ Cache CLEAR_USER error:`, error);
    }
  }

  /**
   * Clear all cache
   */
  clearAllCache(): void {
    try {
      const keys = this.getAllCacheKeys();
      keys.forEach(key => sessionStorage.removeItem(key));
      console.log(`🔧 Cache CLEAR_ALL: ${keys.length} items`);
    } catch (error) {
      console.error(`❌ Cache CLEAR_ALL error:`, error);
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { totalItems: number; totalSize: number; items: Array<{ key: string; size: number; age: number }> } {
    const keys = this.getAllCacheKeys();
    const items = keys.map(fullKey => {
      const data = sessionStorage.getItem(fullKey);
      const size = new Blob([data || '']).size;
      
      try {
        const parsed: CacheItem<any> = JSON.parse(data || '{}');
        const age = Date.now() - (parsed.timestamp || 0);
        return { key: fullKey, size, age };
      } catch {
        return { key: fullKey, size, age: 0 };
      }
    });

    const totalSize = items.reduce((sum, item) => sum + item.size, 0);
    
    return {
      totalItems: items.length,
      totalSize,
      items
    };
  }

  /**
   * Check if cache is healthy (not full)
   */
  isCacheHealthy(): boolean {
    try {
      const stats = this.getCacheStats();
      const maxSize = 5 * 1024 * 1024; // 5MB limit for SessionStorage
      return stats.totalSize < maxSize * 0.8; // 80% threshold
    } catch {
      return false;
    }
  }

  /**
   * Preload cache with essential data
   */
  async preloadCache(userId: string, essentialData: {
    userData?: any;
    dailyTracker?: any;
    allTimePoints?: number;
  }): Promise<void> {
    try {
      console.log('🚀 Cache PRELOAD started for user:', userId);
      
      if (essentialData.userData) {
        this.set('userData', essentialData.userData, undefined, userId);
      }
      
      if (essentialData.dailyTracker) {
        this.set('dailyTracker', essentialData.dailyTracker, undefined, userId);
      }
      
      if (typeof essentialData.allTimePoints === 'number') {
        this.set('allTimePoints', essentialData.allTimePoints, undefined, userId);
      }
      
      console.log('✅ Cache PRELOAD completed');
    } catch (error) {
      console.error('❌ Cache PRELOAD error:', error);
    }
  }

  /**
   * Invalidate related caches when data changes
   */
  invalidateRelated(changedDataType: string, userId: string): void {
    const relationships = {
      'quiz': ['quizStatus', 'dailyTracker', 'allTimePoints'],
      'game': ['gameStatus', 'dailyTracker', 'allTimePoints'],
      'login': ['dailyTracker', 'allTimePoints'],
      'tracker': ['dailyTracker', 'allTimePoints', 'quizStatus', 'gameStatus']
    };

    const toInvalidate = relationships[changedDataType as keyof typeof relationships] || [];
    
    toInvalidate.forEach(cacheKey => {
      this.delete(cacheKey, userId);
    });
    
    if (toInvalidate.length > 0) {
      console.log(`🔧 Cache INVALIDATE_RELATED: ${changedDataType} -> [${toInvalidate.join(', ')}]`);
    }
  }

  // Private helper methods
  private getCacheKey(key: string, userId?: string): string {
    if (userId) {
      return `${this.prefix}user_${userId}_${key}`;
    }
    return `${this.prefix}global_${key}`;
  }

  private getAllCacheKeys(): string[] {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key?.startsWith(this.prefix)) {
        keys.push(key);
      }
    }
    return keys;
  }
}

// Export singleton instance
export const cacheService = new CacheService();

// Utility functions for common cache patterns
export const withCache = async <T>(
  cacheKey: string,
  fetchFn: () => Promise<T>,
  config?: Partial<CacheConfig>,
  userId?: string
): Promise<T> => {
  // Try cache first
  const cached = cacheService.get<T>(cacheKey, config, userId);
  if (cached !== null) {
    return cached;
  }

  // Fetch and cache
  try {
    const data = await fetchFn();
    cacheService.set(cacheKey, data, config, userId);
    return data;
  } catch (error) {
    console.error(`❌ withCache error for ${cacheKey}:`, error);
    throw error;
  }
};

// Performance monitoring utilities
export const logCachePerformance = () => {
  const stats = cacheService.getCacheStats();
  console.log('📊 Cache Performance Stats:', {
    items: stats.totalItems,
    size: `${(stats.totalSize / 1024).toFixed(1)} KB`,
    healthy: cacheService.isCacheHealthy()
  });
};