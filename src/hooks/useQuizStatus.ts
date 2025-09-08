import { useMemo } from 'react';
import { useDailyTracker } from './useDailyTracker';
import type { FinalScore } from '../types/dailyTracker';

interface QuizStatus {
  hasCompletedToday: boolean;
  loading: boolean;
  markQuizCompleted: (dateString?: string, finalScore?: FinalScore) => Promise<void>;
  refreshStatus: () => Promise<void>;
}

export const useQuizStatus = (): QuizStatus => {
  const {
    updateQuizStatus,
    refreshData,
    loading,
    currentMonthData
  } = useDailyTracker();

  // Get today's date string
  const getTodayString = (): string => {
    const now = new Date();
    return now.getDate().toString().padStart(2, '0');
  };

  // Memoize quiz completion status to avoid race conditions
  const hasCompletedToday = useMemo(() => {
    if (!currentMonthData) return false;
    const todayString = getTodayString();
    const todayStatus = currentMonthData.days[todayString];
    return todayStatus?.hasQuiz || false;
  }, [currentMonthData]);

  // Mark quiz as completed with optional date and finalScore
  const markQuizCompleted = async (dateString?: string, finalScore?: FinalScore): Promise<void> => {
    const targetDate = dateString || getTodayString();
    await updateQuizStatus(targetDate, finalScore);
  };

  // Refresh status
  const refreshStatus = async (): Promise<void> => {
    await refreshData();
  };

  return {
    hasCompletedToday,
    loading,
    markQuizCompleted,
    refreshStatus
  };
};