import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { cacheService, withCache } from '../services/cacheService';
import type { UserDailyTracker, DayStatus, DailyTrackerHook, FinalScore, DayPoints, MonthlyPointSummary } from '../types/dailyTracker';

export const useDailyTracker = (): DailyTrackerHook => {
  const { userData } = useAuth();
  const [currentMonthData, setCurrentMonthData] = useState<UserDailyTracker | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get current month in YYYY-MM format
  const getCurrentMonth = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    return `${year}-${month}`;
  };

  // Get today's date in DD format
  const getTodayString = (): string => {
    const now = new Date();
    return now.getDate().toString().padStart(2, '0');
  };

  // Helper function for backward compatibility - ensure finalScore exists
  const ensureFinalScore = (dayStatus: any): DayStatus => {
    return {
      hasLogin: dayStatus.hasLogin || false,
      hasQuiz: dayStatus.hasQuiz || false,
      hasGame: dayStatus.hasGame || false,
      finalScore: dayStatus.finalScore || {
        depression: 0,
        anxiety: 0,
        stress: 0
      }
    };
  };


  // Helper function to create monthly structure if not exists
  const createMonthlyStructure = useCallback(async (userId: string, month: string): Promise<UserDailyTracker> => {
    const [year, monthNum] = month.split('-').map(Number);
    const daysInMonth = new Date(year, monthNum, 0).getDate();
    
    const days: { [key: string]: DayStatus } = {};
    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = day.toString().padStart(2, '0');
      days[dayStr] = {
        hasLogin: false,
        hasQuiz: false,
        hasGame: false,
        finalScore: {
          depression: 0,
          anxiety: 0,
          stress: 0
        }
      };
    }

    const monthlyData: UserDailyTracker = {
      userId,
      month,
      days,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Save to Firestore
    const docRef = doc(db, 'userDailyTracker', `${userId}_${month}`);
    await setDoc(docRef, monthlyData);

    return monthlyData;
  }, []);

  // Load current month data with caching
  const loadCurrentMonthData = useCallback(async (): Promise<void> => {
    if (!userData) {
      setCurrentMonthData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const currentMonth = getCurrentMonth();
      
      // Try cache first
      const cacheKey = `dailyTracker_${currentMonth}`;
      const cached = cacheService.get<UserDailyTracker>(cacheKey, undefined, userData.uid);
      
      if (cached) {
        console.log('✅ Daily tracker loaded from cache');
        setCurrentMonthData(cached);
        setLoading(false);
        return;
      }

      // Fetch from Firestore if not in cache
      console.log('🔄 Loading daily tracker from Firestore...');
      const docRef = doc(db, 'userDailyTracker', `${userData.uid}_${currentMonth}`);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const rawData = docSnap.data() as any;
        // Migrate old data structure to new format
        const migratedDays: { [key: string]: DayStatus } = {};
        
        if (rawData.days) {
          Object.keys(rawData.days).forEach(day => {
            migratedDays[day] = ensureFinalScore(rawData.days[day]);
          });
        }
        
        const data: UserDailyTracker = {
          ...rawData,
          days: migratedDays
        };
        
        // Cache the data
        cacheService.set(cacheKey, data, undefined, userData.uid);
        setCurrentMonthData(data);
      } else {
        // Create monthly structure if it doesn't exist
        console.log('📅 Creating monthly structure for', userData.uid);
        const newMonthlyData = await createMonthlyStructure(userData.uid, currentMonth);
        
        // Cache the new structure
        cacheService.set(cacheKey, newMonthlyData, undefined, userData.uid);
        setCurrentMonthData(newMonthlyData);
      }
    } catch (err) {
      console.error('❌ Error loading monthly data:', err);
      setError('Failed to load monthly data');
    } finally {
      setLoading(false);
    }
  }, [userData, createMonthlyStructure]);

  // Update login status for a specific date
  const updateLoginStatus = useCallback(async (dateString: string): Promise<void> => {
    if (!userData) return;

    try {
      // Update local state immediately for responsive UI
      setCurrentMonthData(prev => {
        if (!prev) return prev;
        const updatedData = {
          ...prev,
          days: {
            ...prev.days,
            [dateString]: {
              ...prev.days[dateString],
              hasLogin: true
            }
          },
          updatedAt: new Date()
        };
        
        // Update cache immediately
        const currentMonth = getCurrentMonth();
        const cacheKey = `dailyTracker_${currentMonth}`;
        cacheService.set(cacheKey, updatedData, undefined, userData.uid);
        
        return updatedData;
      });

      // Invalidate related caches
      cacheService.invalidateRelated('login', userData.uid);

      // Then update Firestore in background
      const currentMonth = getCurrentMonth();
      const docRef = doc(db, 'userDailyTracker', `${userData.uid}_${currentMonth}`);
      
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as UserDailyTracker;
        const updatedDays = {
          ...data.days,
          [dateString]: {
            ...data.days[dateString],
            hasLogin: true
          }
        };

        await updateDoc(docRef, {
          days: updatedDays,
          updatedAt: new Date()
        });
      }

      console.log(`✅ Login status updated for ${dateString}`);
    } catch (err) {
      console.error('❌ Error updating login status:', err);
      // Reload data on error to sync state
      await loadCurrentMonthData();
    }
  }, [userData, loadCurrentMonthData]);

  // Update quiz status for a specific date with optional finalScore
  const updateQuizStatus = useCallback(async (dateString: string, finalScore?: FinalScore): Promise<void> => {
    if (!userData) return;

    try {
      const scoreToSave = finalScore || { depression: 0, anxiety: 0, stress: 0 };
      
      // Update local state immediately for responsive UI
      setCurrentMonthData(prev => {
        if (!prev) return prev;
        const currentDayData = ensureFinalScore(prev.days[dateString] || { hasLogin: false, hasQuiz: false });
        
        return {
          ...prev,
          days: {
            ...prev.days,
            [dateString]: {
              ...currentDayData,
              hasQuiz: true,
              finalScore: scoreToSave
            }
          },
          updatedAt: new Date()
        };
      });

      // Then update Firestore in background
      const currentMonth = getCurrentMonth();
      const docRef = doc(db, 'userDailyTracker', `${userData.uid}_${currentMonth}`);
      
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const rawData = docSnap.data() as any;
        const currentDayData = ensureFinalScore(rawData.days[dateString] || { hasLogin: false, hasQuiz: false, hasGame: false });
        
        const updatedDays = {
          ...rawData.days,
          [dateString]: {
            ...currentDayData,
            hasQuiz: true,
            finalScore: scoreToSave
          }
        };

        await updateDoc(docRef, {
          days: updatedDays,
          updatedAt: new Date()
        });
      }

      console.log(`✅ Quiz status updated for ${dateString}`, finalScore ? 'with scores' : 'without scores');
    } catch (err) {
      console.error('❌ Error updating quiz status:', err);
      // Reload data on error to sync state
      await loadCurrentMonthData();
    }
  }, [userData, loadCurrentMonthData]);

  // Refresh data
  const refreshData = useCallback(async (): Promise<void> => {
    await loadCurrentMonthData();
  }, [loadCurrentMonthData]);

  // Get today's status
  const getTodayStatus = useCallback((): DayStatus | null => {
    if (!currentMonthData) return null;
    const todayString = getTodayString();
    return currentMonthData.days[todayString] || null;
  }, [currentMonthData]);

  // Get login count for current month
  const getMonthLoginCount = useCallback((): number => {
    if (!currentMonthData) return 0;
    return Object.values(currentMonthData.days).filter(day => day.hasLogin).length;
  }, [currentMonthData]);

  // Get quiz count for current month
  const getMonthQuizCount = useCallback((): number => {
    if (!currentMonthData) return 0;
    return Object.values(currentMonthData.days).filter(day => day.hasQuiz).length;
  }, [currentMonthData]);

  // Get game count for current month
  const getMonthGameCount = useCallback((): number => {
    if (!currentMonthData) return 0;
    return Object.values(currentMonthData.days).filter(day => day.hasGame).length;
  }, [currentMonthData]);

  // Get last 7 days data (cross-month if needed)
  const getLast7DaysData = useCallback(async (): Promise<{ date: string; data: DayStatus }[]> => {
    if (!userData) return [];

    const result: { date: string; data: DayStatus }[] = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() - i);
      
      const year = targetDate.getFullYear();
      const month = (targetDate.getMonth() + 1).toString().padStart(2, '0');
      const day = targetDate.getDate().toString().padStart(2, '0');
      const monthKey = `${year}-${month}`;
      const dateLabel = `${day} ${targetDate.toLocaleDateString('id-ID', { month: 'short' })}`;
      
      try {
        // Get tracker data for this month
        const docRef = doc(db, 'userDailyTracker', `${userData.uid}_${monthKey}`);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const rawData = docSnap.data() as any;
          const dayData = rawData.days[day] ? ensureFinalScore(rawData.days[day]) : {
            hasLogin: false,
            hasQuiz: false,
            hasGame: false,
            finalScore: { depression: 0, anxiety: 0, stress: 0 }
          };
          
          result.push({
            date: dateLabel,
            data: dayData
          });
        } else {
          // No tracker for this month, use default values
          result.push({
            date: dateLabel,
            data: {
              hasLogin: false,
              hasQuiz: false,
              hasGame: false,
              finalScore: { depression: 0, anxiety: 0, stress: 0 }
            }
          });
        }
      } catch (error) {
        console.error(`Error fetching data for ${dateLabel}:`, error);
        result.push({
          date: dateLabel,
          data: {
            hasLogin: false,
            hasQuiz: false,
            hasGame: false,
            finalScore: { depression: 0, anxiety: 0, stress: 0 }
          }
        });
      }
    }
    
    return result;
  }, [userData]);

  // Load data when userData changes
  useEffect(() => {
    loadCurrentMonthData();
  }, [loadCurrentMonthData]);

  // Update game status
  const updateGameStatus = useCallback(async (dateString: string): Promise<void> => {
    if (!userData) {
      console.log('❌ No userData available for game status update');
      return;
    }

    try {
      console.log(`🎮 Updating game status for ${dateString}...`);
      
      // Update local state immediately for optimistic UI
      setCurrentMonthData(prev => {
        if (!prev) return null;
        
        const currentDayData = ensureFinalScore(prev.days[dateString] || { hasLogin: false, hasQuiz: false, hasGame: false });
        
        return {
          ...prev,
          days: {
            ...prev.days,
            [dateString]: {
              ...currentDayData,
              hasGame: true
            }
          },
          updatedAt: new Date()
        };
      });

      // Then update Firestore in background
      const currentMonth = getCurrentMonth();
      const docRef = doc(db, 'userDailyTracker', `${userData.uid}_${currentMonth}`);
      
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const rawData = docSnap.data() as any;
        const currentDayData = ensureFinalScore(rawData.days[dateString] || { hasLogin: false, hasQuiz: false, hasGame: false });
        
        const updatedDays = {
          ...rawData.days,
          [dateString]: {
            ...currentDayData,
            hasGame: true
          }
        };

        await updateDoc(docRef, {
          days: updatedDays,
          updatedAt: new Date()
        });
      }

      console.log(`✅ Game status updated for ${dateString}`);
    } catch (err) {
      console.error('❌ Error updating game status:', err);
      // Reload data on error to sync state
      await loadCurrentMonthData();
    }
  }, [userData, loadCurrentMonthData]);

  // POINT SYSTEM IMPLEMENTATION
  const POINTS = {
    LOGIN: 10,
    QUIZ: 50,
    GAME: 100
  };

  // Calculate points for a specific day
  const calculateDayPoints = useCallback((dayStatus: DayStatus): DayPoints => {
    const loginPoints = dayStatus.hasLogin ? POINTS.LOGIN : 0;
    const quizPoints = dayStatus.hasQuiz ? POINTS.QUIZ : 0;
    const gamePoints = dayStatus.hasGame ? POINTS.GAME : 0;
    const totalPoints = loginPoints + quizPoints + gamePoints;

    return {
      loginPoints,
      quizPoints,
      gamePoints,
      totalPoints
    };
  }, []);

  // Get today's points
  const getTodayPoints = useCallback((): DayPoints => {
    const todayStatus = getTodayStatus();
    if (!todayStatus) {
      return {
        loginPoints: 0,
        quizPoints: 0,
        gamePoints: 0,
        totalPoints: 0
      };
    }
    return calculateDayPoints(todayStatus);
  }, [getTodayStatus, calculateDayPoints]);

  // Get monthly point summary
  const getMonthlyPointSummary = useCallback((): MonthlyPointSummary => {
    if (!currentMonthData) {
      return {
        totalPoints: 0,
        loginDays: 0,
        quizDays: 0,
        gameDays: 0,
        averagePerDay: 0,
        maxPossiblePoints: 0,
        achievementRate: 0
      };
    }

    const allDays = Object.values(currentMonthData.days);
    let totalPoints = 0;
    let loginDays = 0;
    let quizDays = 0;
    let gameDays = 0;

    // Calculate total points and activity counts
    allDays.forEach(dayStatus => {
      const dayPoints = calculateDayPoints(dayStatus);
      totalPoints += dayPoints.totalPoints;
      
      if (dayStatus.hasLogin) loginDays++;
      if (dayStatus.hasQuiz) quizDays++;
      if (dayStatus.hasGame) gameDays++;
    });

    const daysInMonth = allDays.length;
    const maxPossiblePoints = daysInMonth * 160; // Max 160 points per day
    const averagePerDay = daysInMonth > 0 ? totalPoints / daysInMonth : 0;
    const achievementRate = maxPossiblePoints > 0 ? (totalPoints / maxPossiblePoints) * 100 : 0;

    return {
      totalPoints,
      loginDays,
      quizDays,
      gameDays,
      averagePerDay: Math.round(averagePerDay * 100) / 100, // Round to 2 decimal places
      maxPossiblePoints,
      achievementRate: Math.round(achievementRate * 100) / 100 // Round to 2 decimal places
    };
  }, [currentMonthData, calculateDayPoints]);

  // Get all time point summary with caching (scan actual documents first, then calculate)
  const getAllTimePointSummary = useCallback(async (): Promise<MonthlyPointSummary> => {
    if (!userData) {
      return {
        totalPoints: 0,
        loginDays: 0,
        quizDays: 0,
        gameDays: 0,
        averagePerDay: 0,
        maxPossiblePoints: 0,
        achievementRate: 0
      };
    }

    try {
      // Try cache first
      const cacheKey = 'allTimePoints';
      const cached = cacheService.get<MonthlyPointSummary>(cacheKey, undefined, userData.uid);
      
      if (cached) {
        console.log('✅ All-time points loaded from cache:', cached.totalPoints);
        return cached;
      }

      console.log('🔍 getAllTimePointSummary: Starting document scan for user:', userData.uid);
      
      // Step 1: Scan for existing documents instead of assuming 12 months exist
      const existingDocuments: string[] = [];
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;

      // Check up to 24 months back to ensure we catch all historical data
      for (let i = 0; i < 24; i++) {
        let targetMonth = currentMonth - i;
        let targetYear = currentYear;

        // Handle year rollover
        if (targetMonth <= 0) {
          targetMonth += 12;
          targetYear--;
        }

        const monthKey = `${targetYear}-${targetMonth.toString().padStart(2, '0')}`;
        const docId = `${userData.uid}_${monthKey}`;
        
        try {
          const docRef = doc(db, 'userDailyTracker', docId);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const rawData = docSnap.data() as any;
            // Only include documents that actually have day data
            if (rawData.days && Object.keys(rawData.days).length > 0) {
              existingDocuments.push(monthKey);
              console.log(`✅ Found valid tracker for ${monthKey} with ${Object.keys(rawData.days).length} days`);
            }
          }
        } catch (error) {
          console.error(`Error checking document for ${monthKey}:`, error);
        }
      }

      console.log(`📋 Found ${existingDocuments.length} existing tracker documents:`, existingDocuments);

      // Step 2: Calculate points only for existing documents
      let totalPoints = 0;
      let loginDays = 0;
      let quizDays = 0;
      let gameDays = 0;
      let totalDays = 0;

      for (const monthKey of existingDocuments) {
        const docId = `${userData.uid}_${monthKey}`;
        
        try {
          console.log(`📊 Processing ${monthKey}...`);
          
          const docRef = doc(db, 'userDailyTracker', docId);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const rawData = docSnap.data() as any;
            
            if (rawData.days) {
              const monthDays = Object.values(rawData.days) as any[];
              totalDays += monthDays.length;
              
              let monthLoginDays = 0;
              let monthQuizDays = 0;
              let monthGameDays = 0;
              let monthPoints = 0;

              monthDays.forEach((dayStatus: any) => {
                // Ensure backwards compatibility
                const ensuredDayStatus = {
                  hasLogin: dayStatus.hasLogin || false,
                  hasQuiz: dayStatus.hasQuiz || false,
                  hasGame: dayStatus.hasGame || false,
                  finalScore: dayStatus.finalScore || {
                    depression: 0,
                    anxiety: 0,
                    stress: 0
                  }
                };
                
                const dayPoints = calculateDayPoints(ensuredDayStatus);
                totalPoints += dayPoints.totalPoints;
                monthPoints += dayPoints.totalPoints;
                
                if (ensuredDayStatus.hasLogin) {
                  loginDays++;
                  monthLoginDays++;
                }
                if (ensuredDayStatus.hasQuiz) {
                  quizDays++;
                  monthQuizDays++;
                }
                if (ensuredDayStatus.hasGame) {
                  gameDays++;
                  monthGameDays++;
                }
              });
              
              console.log(`📊 ${monthKey} summary:`, {
                days: monthDays.length,
                loginDays: monthLoginDays,
                quizDays: monthQuizDays,
                gameDays: monthGameDays,
                totalPoints: monthPoints
              });
            }
          }
        } catch (error) {
          console.error(`Error processing data for ${monthKey}:`, error);
        }
      }

      console.log('🏆 Final cross-month getAllTime summary:', {
        existingDocuments: existingDocuments.length,
        totalDays,
        totalPoints,
        loginDays,
        quizDays,
        gameDays
      });

      const maxPossiblePoints = totalDays * 160;
      const averagePerDay = totalDays > 0 ? totalPoints / totalDays : 0;
      const achievementRate = maxPossiblePoints > 0 ? (totalPoints / maxPossiblePoints) * 100 : 0;

      const result = {
        totalPoints,
        loginDays,
        quizDays,
        gameDays,
        averagePerDay: Math.round(averagePerDay * 100) / 100,
        maxPossiblePoints,
        achievementRate: Math.round(achievementRate * 100) / 100
      };
      
      // Cache the result (reuse existing cacheKey variable)
      cacheService.set(cacheKey, result, undefined, userData.uid);
      console.log('💾 All-time points cached:', result.totalPoints);

      return result;

    } catch (error) {
      console.error('Error calculating all-time point summary:', error);
      return {
        totalPoints: 0,
        loginDays: 0,
        quizDays: 0,
        gameDays: 0,
        averagePerDay: 0,
        maxPossiblePoints: 0,
        achievementRate: 0
      };
    }
  }, [userData, calculateDayPoints]);

  return {
    currentMonthData,
    loading,
    error,
    updateLoginStatus,
    updateQuizStatus,
    updateGameStatus,
    refreshData,
    getTodayStatus,
    getMonthLoginCount,
    getMonthQuizCount,
    getMonthGameCount,
    getLast7DaysData,
    // Point system functions
    calculateDayPoints,
    getTodayPoints,
    getMonthlyPointSummary,
    getAllTimePointSummary
  };
};