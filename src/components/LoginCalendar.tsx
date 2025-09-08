import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDailyTracker } from '../hooks/useDailyTracker';

export const LoginCalendar = () => {
  const { userData } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [currentDate] = useState(new Date());
  
  const {
    currentMonthData,
    loading,
    updateLoginStatus,
    getMonthLoginCount,
    getMonthQuizCount,
    getMonthGameCount,
    refreshData
  } = useDailyTracker();

  // Get days in current month
  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  // Get status for a specific day
  const getDayStatus = (day: number) => {
    if (!currentMonthData) return { hasLogin: false, hasQuiz: false, hasGame: false };
    const dayStr = day.toString().padStart(2, '0');
    return currentMonthData.days[dayStr] || { hasLogin: false, hasQuiz: false, hasGame: false };
  };

  // Get today's day number
  const getTodayDay = (): number => {
    return new Date().getDate();
  };

  // Auto track login when opening calendar
  const handleCalendarOpen = async () => {
    setIsOpen(true);
    
    // Track today's login
    if (userData) {
      const todayString = getTodayDay().toString().padStart(2, '0');
      await updateLoginStatus(todayString);
      await refreshData();
    }
  };

  useEffect(() => {
    if (userData && isOpen) {
      refreshData();
    }
  }, [userData, isOpen]);

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  return (
    <>
      {/* Calendar Button */}
      <button
        onClick={handleCalendarOpen}
        className="absolute top-4 left-4 md:top-6 md:left-6 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white p-3 md:p-4 lg:p-5 rounded-full transition-all duration-200 shadow-lg z-10 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-amber-300"
        title={`Login Calendar - ${getMonthLoginCount()} login, ${getMonthQuizCount()} quiz, ${getMonthGameCount()} game bulan ini`}
      >
        <div className="relative">
          <svg className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {getMonthLoginCount() > 0 && (
            <div className="absolute -top-2 -right-2 bg-yellow-500 text-amber-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
              {getMonthLoginCount()}
            </div>
          )}
        </div>
      </button>

      {/* Calendar Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-white to-amber-50 rounded-3xl shadow-2xl p-8 max-w-md w-full border-4 border-amber-300">
            <div className="relative text-center mb-6">
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-0 right-0 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              <div className="text-4xl mb-2">📅</div>
              <h2 className="text-2xl font-bold text-amber-900 font-cat mb-2">
                Kalender Login Harian
              </h2>
              <p className="text-amber-700 font-cat font-semibold">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </p>
              <div className="mt-2 space-y-1">
                <p className="text-amber-800 font-bold text-lg">
                  🎯 {getMonthLoginCount()} hari login bulan ini!
                </p>
                <p className="text-orange-700 font-bold text-md">
                  🧠 {getMonthQuizCount()} quiz selesai bulan ini!
                </p>
                <p className="text-purple-700 font-bold text-md">
                  🎮 {getMonthGameCount()} game selesai bulan ini!
                </p>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="text-2xl animate-spin mb-2">⏳</div>
                <p>Memuat data...</p>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200">
                {/* Day headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {dayNames.map(day => (
                    <div key={day} className="text-center text-sm font-bold text-amber-800 p-2">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar days */}
                <div className="grid grid-cols-7 gap-1">
                  {getDaysInMonth().map((day, index) => {
                    if (day === null) {
                      return <div key={index} className="p-2"></div>;
                    }

                    const dayStatus = getDayStatus(day);
                    const isToday = day === getTodayDay();
                    const { hasLogin, hasQuiz, hasGame } = dayStatus;

                    // Determine background color and text color with brown-orange-yellow theme
                    let bgColor = 'bg-amber-100 text-amber-500'; // Default: not logged in
                    let checkmarkIcon = null;

                    if (hasLogin && hasQuiz && hasGame) {
                      // All activities completed - Golden checkmark with game icon
                      bgColor = 'bg-gradient-to-br from-yellow-400 to-amber-400 text-white';
                      checkmarkIcon = (
                        <>
                          <div className="absolute top-0 right-0 text-white text-xs font-bold">
                            ✓
                          </div>
                          <div className="absolute bottom-0 left-0 text-white text-xs">
                            🎮
                          </div>
                        </>
                      );
                    } else if (hasLogin && hasQuiz && !hasGame) {
                      // Login and quiz completed, game not completed - Orange with game alert
                      bgColor = 'bg-gradient-to-br from-yellow-500 to-amber-500 text-white';
                      checkmarkIcon = (
                        <>
                          <div className="absolute top-0 right-0 text-white text-xs font-bold">
                            ✓
                          </div>
                          <div className="absolute -top-1 -left-1 bg-purple-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                            G
                          </div>
                        </>
                      );
                    } else if (hasLogin && !hasQuiz) {
                      // Only login - Orange checkmark + red quiz alert
                      bgColor = 'bg-gradient-to-br from-orange-500 to-amber-600 text-white';
                      checkmarkIcon = (
                        <>
                          <div className="absolute top-0 right-0 text-white text-xs font-bold">
                            ✓
                          </div>
                          <div className="absolute -top-1 -left-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                            !
                          </div>
                        </>
                      );
                    }

                    return (
                      <div
                        key={day}
                        className={`
                          relative p-2 text-center text-sm font-bold rounded-lg transition-all duration-200
                          ${isToday ? 'ring-2 ring-yellow-500 shadow-lg' : ''}
                          ${bgColor}
                        `}
                      >
                        {day}
                        {checkmarkIcon}
                        {isToday && (
                          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-2 h-1 bg-yellow-500 rounded-full"></div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Legend with brown-orange-yellow theme */}
                <div className="mt-4 text-xs text-amber-700 space-y-2">
                  <h4 className="font-bold text-sm text-amber-900">Keterangan:</h4>
                  <div className="flex items-center gap-2">
                    <div className="relative w-5 h-5 bg-gradient-to-br from-yellow-400 to-amber-400 rounded">
                      <div className="absolute top-0 right-0 text-white text-xs font-bold">✓</div>
                      <div className="absolute bottom-0 left-0 text-white text-xs">🎮</div>
                    </div>
                    <span className="font-semibold">Semua selesai: Login + Quiz + Game (Emas + 🎮)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative w-5 h-5 bg-gradient-to-br from-yellow-500 to-amber-500 rounded">
                      <div className="absolute top-0 right-0 text-white text-xs font-bold">✓</div>
                      <div className="absolute -top-1 -left-1 bg-purple-500 text-white text-xs rounded-full h-3 w-3 flex items-center justify-center font-bold">G</div>
                    </div>
                    <span className="font-semibold">Login + Quiz, Game belum (Kuning + G)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative w-5 h-5 bg-gradient-to-br from-orange-500 to-amber-600 rounded">
                      <div className="absolute top-0 right-0 text-white text-xs font-bold">✓</div>
                      <div className="absolute -top-1 -left-1 bg-red-500 text-white text-xs rounded-full h-3 w-3 flex items-center justify-center font-bold">!</div>
                    </div>
                    <span className="font-semibold">Hanya login (Orange + !)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-amber-100 rounded border border-amber-200"></div>
                    <span className="font-semibold">Belum login</span>
                  </div>
                  <div className="flex items-center gap-2 relative">
                    <div className="w-5 h-5 bg-amber-100 rounded ring-2 ring-yellow-500 border border-amber-200">
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-2 h-1 bg-yellow-500 rounded-full"></div>
                    </div>
                    <span className="font-semibold">Hari ini</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};