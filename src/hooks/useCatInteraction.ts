import { useState, useEffect, useCallback } from 'react';
import { useMotivationalQuotes } from './useMotivationalQuotes';

interface UseCatInteractionProps {
  userData?: { nickname?: string } | null;
  isAllLoaded: boolean;
}

export const useCatInteraction = ({ userData, isAllLoaded }: UseCatInteractionProps) => {
  const [catImageLoaded, setCatImageLoaded] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  
  const {
    currentQuote,
    isInitialGreeting,
    getNewQuote,
    setInitialGreeting,
    resetQuoteState
  } = useMotivationalQuotes();

  // Handle cat tap/click
  const handleCatTap = useCallback(() => {
    const newQuote = getNewQuote();
    setShowBubble(true);
    return newQuote;
  }, [getNewQuote]);

  // Handle cat image load success
  const handleCatImageLoad = useCallback(() => {
    console.log('✅ Dashboard cat animation displayed successfully');
    setCatImageLoaded(true);
  }, []);

  // Handle cat image load error
  const handleCatImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    console.error('❌ Dashboard cat animation failed to display');
    const target = e.target as HTMLImageElement;
    // Fallback SVG image
    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzg0IiBoZWlnaHQ9IjM4NCIgdmlld0JveD0iMCAwIDM4NCAzODQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMTkyIiBjeT0iMTAwIiByPSIxMCIgZmlsbD0iI2ZiOTIzYyIvPjxjaXJjbGUgY3g9IjE1MiIgY3k9IjEyMCIgcj0iOCIgZmlsbD0iIzlhNDQxMiIvPjxjaXJjbGUgY3g9IjIzMiIgY3k9IjEyMCIgcj0iOCIgZmlsbD0iIzlhNDQxMiIvPjxlbGxpcHNlIGN4PSIxOTIiIGN5PSIxNjAiIHJ4PSI2MCIgcnk9IjQwIiBmaWxsPSIjZjk3MzE2Ci8+PGNpcmNsZSBjeD0iMTgyIiBjeT0iMTUwIiByPSI0IiBmaWxsPSIjN2MyZDEyIi8+PGNpcmNsZSBjeD0iMjAyIiBjeT0iMTUwIiByPSI0IiBmaWxsPSIjN2MyZDEyIi8+PGNpcmNsZSBjeD0iMTkyIiBjeT0iMTY4IiByPSIzIiBmaWxsPSIjN2MyZDEyIi8+PHRleHQgeD0iMTkyIiB5PSIyNDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNmOTczMTYiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyMCI+8J+QsSDwn5Cx8J+QsSDwn5Cx8J+QsTwvdGV4dD48L3N2Zz4=';
    // Even for fallback image, mark as loaded
    setCatImageLoaded(true);
  }, []);

  // Show bubble after cat image is fully loaded and displayed
  useEffect(() => {
    if (catImageLoaded) {
      // Wait a bit more to ensure cat is visually ready
      const timer = setTimeout(() => {
        setInitialGreeting(userData?.nickname);
        setShowBubble(true);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [catImageLoaded, userData, setInitialGreeting]);

  // Reset states when loading starts
  useEffect(() => {
    if (!isAllLoaded) {
      setCatImageLoaded(false);
      setShowBubble(false);
      resetQuoteState();
    }
  }, [isAllLoaded, resetQuoteState]);

  return {
    catImageLoaded,
    showBubble,
    currentQuote: currentQuote,
    isInitialGreeting,
    handleCatTap,
    handleCatImageLoad,
    handleCatImageError,
    setCatImageLoaded,
    setShowBubble
  };
};