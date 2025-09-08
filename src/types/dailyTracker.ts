export interface FinalScore {
  depression: number;
  anxiety: number;
  stress: number;
}

export interface DayStatus {
  hasLogin: boolean;
  hasQuiz: boolean;
  hasGame: boolean;
  finalScore: FinalScore;
}

export interface UserDailyTracker {
  userId: string;
  month: string; // Format: YYYY-MM
  days: {
    [dayString: string]: DayStatus; // "01", "02", etc.
  };
  createdAt?: any;
  updatedAt?: any;
}

export interface PointSystem {
  LOGIN_POINTS: 10;
  QUIZ_POINTS: 50;
  GAME_POINTS: 100;
  MAX_DAILY_POINTS: 160;
}

export interface DayPoints {
  loginPoints: number;
  quizPoints: number;
  gamePoints: number;
  totalPoints: number;
}

export interface MonthlyPointSummary {
  totalPoints: number;
  loginDays: number;
  quizDays: number;
  gameDays: number;
  averagePerDay: number;
  maxPossiblePoints: number;
  achievementRate: number; // percentage
}

export interface DailyTrackerHook {
  currentMonthData: UserDailyTracker | null;
  loading: boolean;
  error: string | null;
  updateLoginStatus: (date: string) => Promise<void>;
  updateQuizStatus: (date: string, finalScore?: FinalScore) => Promise<void>;
  updateGameStatus: (date: string) => Promise<void>;
  refreshData: () => Promise<void>;
  getTodayStatus: () => DayStatus | null;
  getMonthLoginCount: () => number;
  getMonthQuizCount: () => number;
  getMonthGameCount: () => number;
  getLast7DaysData: () => Promise<{ date: string; data: DayStatus }[]>;
  // Point system functions
  calculateDayPoints: (dayStatus: DayStatus) => DayPoints;
  getTodayPoints: () => DayPoints;
  getMonthlyPointSummary: () => MonthlyPointSummary;
  getAllTimePointSummary: () => Promise<MonthlyPointSummary>;
}

export type ScoreCategory = 'Normal' | 'Mild' | 'Moderate' | 'Severe' | 'Extremely Severe';

export interface ScoreWithCategory {
  score: number;
  category: ScoreCategory;
}

export interface HistoricalData {
  date: string;
  finalScore: FinalScore;
}