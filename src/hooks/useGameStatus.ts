import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDailyTracker } from './useDailyTracker';

export const useGameStatus = () => {
  const { userData } = useAuth();
  const { getTodayStatus } = useDailyTracker();
  const [hasCompletedToday, setHasCompletedToday] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkGameStatus = () => {
    if (!userData) {
      setHasCompletedToday(false);
      setLoading(false);
      return;
    }

    const todayStatus = getTodayStatus();
    setHasCompletedToday(todayStatus?.hasGame || false);
    setLoading(false);
  };

  const refreshStatus = () => {
    setLoading(true);
    setTimeout(checkGameStatus, 100);
  };

  useEffect(() => {
    checkGameStatus();
  }, [userData, getTodayStatus]);

  return {
    hasCompletedToday,
    loading,
    refreshStatus
  };
};