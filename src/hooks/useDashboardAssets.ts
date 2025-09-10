import { useState, useEffect, useCallback } from 'react';
import { storage } from '../lib/firebase';
import { ref, getDownloadURL } from 'firebase/storage';
import { useImageCache } from './useImageCache';
import { cacheService } from '../services/cacheService';

interface DashboardAssets {
  videoUrl: string | null;
  backgroundUrl: string | null;
}

interface AssetStatus {
  loaded: boolean;
  url: string | null;
  error: string | null;
}

interface LoadingProgress {
  video: AssetStatus;
  background: AssetStatus;
  isComplete: boolean;
  progress: number;
  uiReady: boolean;
}

export const useDashboardAssets = () => {
  const [loadingProgress, setLoadingProgress] = useState<LoadingProgress>({
    video: { loaded: false, url: null, error: null },
    background: { loaded: false, url: null, error: null },
    isComplete: false,
    progress: 0,
    uiReady: false
  });
  
  const { loadImage } = useImageCache();

  const loadAssets = useCallback(async () => {
    console.log('🔄 Loading dashboard assets...');
    
    // Check if assets are already cached and ready
    const cachedAssets = cacheService.get<DashboardAssets>('assets');
    if (cachedAssets?.videoUrl && cachedAssets?.backgroundUrl) {
      console.log('✅ Assets loaded from cache instantly');
      setLoadingProgress({
        video: { loaded: true, url: cachedAssets.videoUrl, error: null },
        background: { loaded: true, url: cachedAssets.backgroundUrl, error: null },
        isComplete: true,
        progress: 100,
        uiReady: true
      });
      return;
    }
    
    // Reset loading state
    setLoadingProgress({
      video: { loaded: false, url: null, error: null },
      background: { loaded: false, url: null, error: null },
      isComplete: false,
      progress: 0,
      uiReady: false
    });

    // Load video/animation
    const videoPromise = (async () => {
      const videoPaths = ['AssetsDashboard/cat2.gif'];
      
      for (const path of videoPaths) {
        try {
          console.log(`🔍 Loading video from: ${path}`);
          
          const videoUrl = await loadImage(`dashboard-video-${path}`, async () => {
            const gifRef = ref(storage, path);
            return await getDownloadURL(gifRef);
          });
          
          console.log(`✅ Video loaded successfully from: ${path}`);
          setLoadingProgress(prev => ({
            ...prev,
            video: { loaded: true, url: videoUrl, error: null }
          }));
          return;
        } catch (error) {
          console.warn(`⚠️ Failed to load video from ${path}:`, error);
          continue;
        }
      }
      
      // If all paths failed
      setLoadingProgress(prev => ({
        ...prev,
        video: { loaded: true, url: null, error: 'Failed to load video asset' }
      }));
    })();

    // Load background
    const backgroundPromise = (async () => {
      const backgroundPaths = ['AssetsDashboard/environtment.png'];
      
      for (const path of backgroundPaths) {
        try {
          console.log(`🔍 Loading background from: ${path}`);
          
          const backgroundUrl = await loadImage(`dashboard-background-${path}`, async () => {
            const backgroundRef = ref(storage, path);
            return await getDownloadURL(backgroundRef);
          });
          
          console.log(`✅ Background loaded successfully from: ${path}`);
          setLoadingProgress(prev => ({
            ...prev,
            background: { loaded: true, url: backgroundUrl, error: null }
          }));
          return;
        } catch (error) {
          console.warn(`⚠️ Failed to load background from ${path}:`, error);
          continue;
        }
      }
      
      // If all paths failed
      setLoadingProgress(prev => ({
        ...prev,
        background: { loaded: true, url: null, error: 'Failed to load background asset' }
      }));
    })();

    // Wait for both promises to complete
    await Promise.allSettled([videoPromise, backgroundPromise]);
    
    console.log('🎉 All dashboard assets loading completed');
    
    // Get final assets from current state
    setLoadingProgress(prev => {
      // Cache assets for next visit
      const finalAssets: DashboardAssets = {
        videoUrl: prev.video.url,
        backgroundUrl: prev.background.url
      };
      
      if (finalAssets.videoUrl && finalAssets.backgroundUrl) {
        cacheService.set('assets', finalAssets);
        console.log('💾 Assets cached for next visit');
      }
      
      // Complete the progress bar
      return {
        ...prev,
        progress: 100,
        isComplete: true
      };
    });
    
    // Wait 2 seconds for UI to be fully ready before showing dashboard
    setTimeout(() => {
      console.log('✨ UI is now ready, showing dashboard');
      setLoadingProgress(prev => ({
        ...prev,
        uiReady: true
      }));
    }, 2000);
  }, [loadImage]);

  // Update progress whenever loading state changes
  useEffect(() => {
    const loadedCount = [loadingProgress.video.loaded, loadingProgress.background.loaded].filter(Boolean).length;
    const totalAssets = 2;
    const progress = (loadedCount / totalAssets) * 100;
    const isComplete = loadedCount === totalAssets;
    
    if (progress !== loadingProgress.progress || isComplete !== loadingProgress.isComplete) {
      setLoadingProgress(prev => ({
        ...prev,
        progress,
        isComplete
      }));
    }
  }, [loadingProgress.video.loaded, loadingProgress.background.loaded, loadingProgress.progress, loadingProgress.isComplete]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const retry = useCallback(() => {
    loadAssets();
  }, [loadAssets]);

  const assets: DashboardAssets = {
    videoUrl: loadingProgress.video.url,
    backgroundUrl: loadingProgress.background.url
  };

  const errors = [
    loadingProgress.video.error,
    loadingProgress.background.error
  ].filter(Boolean) as string[];

  return {
    assets,
    loading: {
      video: !loadingProgress.video.loaded,
      background: !loadingProgress.background.loaded,
      overall: !loadingProgress.uiReady
    },
    progress: loadingProgress.progress,
    errors,
    retry,
    isAllLoaded: loadingProgress.uiReady
  };
};