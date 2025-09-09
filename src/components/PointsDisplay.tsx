import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDailyTracker } from '../hooks/useDailyTracker';
import type { MonthlyPointSummary } from '../types/dailyTracker';

export const PointsDisplay: React.FC = () => {
  const { userData } = useAuth();
  const { 
    getTodayPoints, 
    getMonthlyPointSummary, 
    getAllTimePointSummary,
    loading 
  } = useDailyTracker();
  
  const [allTimeData, setAllTimeData] = useState<MonthlyPointSummary | null>(null);
  const [allTimeLoading, setAllTimeLoading] = useState(false);

  const todayPoints = getTodayPoints();
  const monthlyPoints = getMonthlyPointSummary();

  // Load all-time data on mount
  useEffect(() => {
    const loadAllTimeData = async () => {
      if (userData && !loading) {
        console.log('🔍 Loading all-time data...');
        setAllTimeLoading(true);
        try {
          const data = await getAllTimePointSummary();
          console.log('✅ All-time data loaded:', data);
          setAllTimeData(data);
        } catch (error) {
          console.error('❌ Error loading all-time data:', error);
        } finally {
          setAllTimeLoading(false);
        }
      }
    };

    loadAllTimeData();
  }, [userData, loading, getAllTimePointSummary]);

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 border-2 border-amber-200">
        <div className="animate-pulse">
          <div className="h-4 bg-amber-200 rounded mb-2"></div>
          <div className="h-8 bg-amber-300 rounded mb-4"></div>
          <div className="grid grid-cols-3 gap-2">
            <div className="h-12 bg-amber-200 rounded"></div>
            <div className="h-12 bg-orange-200 rounded"></div>
            <div className="h-12 bg-yellow-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 border-2 border-amber-200 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-center mb-6">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏆</span>
          <h3 className="text-xl font-bold text-amber-900 font-cat">Nekomo Points System</h3>
        </div>
      </div>

      {/* Today's Points */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-amber-800 mb-3">Poin Hari Ini (Max: 160)</h4>
        <div className="bg-white rounded-xl p-4 border border-amber-200">
          <div className="grid grid-cols-4 gap-3 text-center">
            <div className="flex flex-col">
              <span className="text-lg">🎯</span>
              <span className="text-2xl font-bold text-amber-700">{todayPoints.totalPoints}</span>
              <span className="text-xs text-amber-600 font-medium">Total</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg">📅</span>
              <span className="text-lg font-bold text-green-600">+{todayPoints.loginPoints}</span>
              <span className="text-xs text-gray-600 font-medium">Login</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg">🧠</span>
              <span className="text-lg font-bold text-blue-600">+{todayPoints.quizPoints}</span>
              <span className="text-xs text-gray-600 font-medium">Quiz</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg">🎮</span>
              <span className="text-lg font-bold text-purple-600">+{todayPoints.gamePoints}</span>
              <span className="text-xs text-gray-600 font-medium">Game</span>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="mt-4">
            <div className="bg-amber-100 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min((todayPoints.totalPoints / 160) * 100, 100)}%` }}
              ></div>
            </div>
            <div className="text-xs text-amber-600 text-center mt-1">
              {todayPoints.totalPoints}/160 poin hari ini
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Summary */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-amber-800 mb-3">Ringkasan Bulan Ini</h4>
        <div className="bg-white rounded-xl p-4 border border-amber-200">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-amber-700">{monthlyPoints.totalPoints.toLocaleString()}</div>
              <div className="text-sm text-amber-600 font-medium">Total Poin</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">{monthlyPoints.achievementRate}%</div>
              <div className="text-sm text-orange-500 font-medium">Achievement Rate</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
              <div className="text-xl font-bold text-green-700">{monthlyPoints.loginDays}</div>
              <div className="text-xs text-green-600 font-medium">Login Hari</div>
            </div>
            <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
              <div className="text-xl font-bold text-blue-700">{monthlyPoints.quizDays}</div>
              <div className="text-xs text-blue-600 font-medium">Quiz Hari</div>
            </div>
            <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200">
              <div className="text-xl font-bold text-purple-700">{monthlyPoints.gameDays}</div>
              <div className="text-xs text-purple-600 font-medium">Game Hari</div>
            </div>
          </div>

          <div className="text-center text-sm text-gray-600">
            <div className="mb-1">
              <span className="font-medium">Rata-rata per hari:</span> {monthlyPoints.averagePerDay} poin
            </div>
          </div>
        </div>
      </div>

      {/* All-Time Summary */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-amber-800 mb-3">Ringkasan Semua Waktu</h4>
        {allTimeLoading ? (
          <div className="bg-white rounded-xl p-4 border border-amber-200">
            <div className="animate-pulse">
              <div className="h-4 bg-amber-200 rounded mb-2"></div>
              <div className="h-8 bg-amber-300 rounded mb-4"></div>
              <div className="grid grid-cols-3 gap-2">
                <div className="h-12 bg-amber-200 rounded"></div>
                <div className="h-12 bg-orange-200 rounded"></div>
                <div className="h-12 bg-yellow-200 rounded"></div>
              </div>
            </div>
          </div>
        ) : allTimeData ? (
          <div className="bg-white rounded-xl p-4 border border-amber-200">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-700">{allTimeData.totalPoints.toLocaleString()}</div>
                <div className="text-sm text-amber-600 font-medium">Total Poin</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">{allTimeData.achievementRate}%</div>
                <div className="text-sm text-orange-500 font-medium">Achievement Rate</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                <div className="text-xl font-bold text-green-700">{allTimeData.loginDays}</div>
                <div className="text-xs text-green-600 font-medium">Login Hari</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                <div className="text-xl font-bold text-blue-700">{allTimeData.quizDays}</div>
                <div className="text-xs text-blue-600 font-medium">Quiz Hari</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200">
                <div className="text-xl font-bold text-purple-700">{allTimeData.gameDays}</div>
                <div className="text-xs text-purple-600 font-medium">Game Hari</div>
              </div>
            </div>

            <div className="text-center text-sm text-gray-600">
              <div className="mb-1">
                <span className="font-medium">Rata-rata per hari:</span> {allTimeData.averagePerDay} poin
              </div>
              <div>
                <span className="font-medium">Total hari aktif:</span> {allTimeData.maxPossiblePoints / 160} hari
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl p-4 border border-amber-200 text-center text-gray-500">
            <div className="text-4xl mb-2">📊</div>
            <div>Tidak ada data historis</div>
          </div>
        )}
      </div>

      {/* Point System Info */}
      <div className="mt-4 p-3 bg-gradient-to-r from-amber-100 to-orange-100 rounded-lg border border-amber-200">
        <div className="text-xs text-amber-700 text-center font-medium">
          💡 Sistem Poin: Login (+10) • Quiz (+50) • Game (+100) • Max: 160/hari
        </div>
      </div>
    </div>
  );
};