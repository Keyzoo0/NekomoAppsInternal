import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useDashboardAssets } from '../hooks/useDashboardAssets';
import { useCatInteraction } from '../hooks/useCatInteraction';
import { useHistoricalChart } from '../hooks/useHistoricalChart';
import { LoadingScreen } from '../components/LoadingScreen';
import { LoginCalendar } from '../components/LoginCalendar';
import { ChatbotModal } from '../components/chatbot/ChatbotModal';
import { PointsDisplay } from '../components/PointsDisplay';
import { useQuizStatus } from '../hooks/useQuizStatus';
import { useGameStatus } from '../hooks/useGameStatus';
import { useDailyTracker } from '../hooks/useDailyTracker';
import { getScoreWithCategory, getCategoryColor } from '../utils/dass21';
import { cacheService, logCachePerformance } from '../services/cacheService';

export const Dashboard = () => {
  const { userData, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showPoints, setShowPoints] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // Custom hooks
  const { assets, loading, progress, errors, retry, isAllLoaded } = useDashboardAssets();
  const { hasCompletedToday, loading: quizLoading, refreshStatus } = useQuizStatus();
  const { hasCompletedToday: hasCompletedGameToday, loading: gameLoading, refreshStatus: refreshGameStatus } = useGameStatus();
  const { getTodayStatus, updateLoginStatus, getAllTimePointSummary } = useDailyTracker();
  
  // All-time points state
  const [allTimePoints, setAllTimePoints] = useState<number | null>(null);
  
  // Cat interaction hook
  const {
    showBubble,
    currentQuote,
    handleCatTap,
    handleCatImageLoad,
    handleCatImageError
  } = useCatInteraction({ userData, isAllLoaded });
  
  // Historical chart hook
  const {
    showHistoricalModal,
    historicalData,
    chartLoading,
    openHistoricalModal,
    closeHistoricalModal,
    calculateHistoricalAverages
  } = useHistoricalChart();

  // Logout handlers

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  // Track screen size for mobile detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Track login and refresh quiz status when component mounts with caching
  useEffect(() => {
    const trackLoginAndRefreshStatus = async () => {
      if (userData) {
        // Start both operations in parallel for faster loading
        const today = new Date().getDate().toString().padStart(2, '0');
        
        const [loginResult, allTimeData] = await Promise.allSettled([
          updateLoginStatus(today),
          getAllTimePointSummary()
        ]);
        
        // Handle all-time points result
        if (allTimeData.status === 'fulfilled') {
          setAllTimePoints(allTimeData.value.totalPoints);
          console.log('✅ Dashboard data loaded, total points:', allTimeData.value.totalPoints);
        } else {
          console.error('Error loading all-time points:', allTimeData.reason);
          setAllTimePoints(0);
        }
        
        if (loginResult.status === 'rejected') {
          console.error('Error updating login status:', loginResult.reason);
        }
      }
    };

    trackLoginAndRefreshStatus();
  }, [userData, updateLoginStatus, getAllTimePointSummary]);

  // Setup periodic refresh and focus listeners
  useEffect(() => {
    if (!userData) return;

    // Refresh status when user returns to this tab/window
    const handleFocus = () => {
      refreshStatus();
      refreshGameStatus();
    };
    
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refreshStatus();
        refreshGameStatus();
      }
    };
    
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [userData, refreshStatus, refreshGameStatus]);

  // Cache performance monitoring
  useEffect(() => {
    if (userData) {
      // Log cache performance
      logCachePerformance();
      
      // Cleanup old caches if needed
      if (!cacheService.isCacheHealthy()) {
        console.log('🧹 Cache cleanup needed, clearing old entries...');
        cacheService.clearAllCache();
      }
    }
  }, [userData]);

  // Get current login status with memoization
  const { hasLoggedInToday } = useMemo(() => {
    const todayStatus = getTodayStatus();
    return {
      hasLoggedInToday: todayStatus?.hasLogin || false
    };
  }, [getTodayStatus]);



  if (!userData) {
    return <LoadingScreen message="Memuat data pengguna..." />;
  }

  // Show loading screen while assets are downloading
  if (!isAllLoaded) {
    let currentMessage = 'Memuat semua aset dashboard...';
    
    // More specific messages based on what's still loading
    if (loading.video && loading.background) {
      currentMessage = 'Memuat animasi dan latar belakang...';
    } else if (loading.video && !loading.background) {
      currentMessage = 'Memuat animasi kucing...';
    } else if (!loading.video && loading.background) {
      currentMessage = 'Memuat latar belakang...';
    } else if (progress >= 100) {
      currentMessage = 'Menyiapkan interface...';
    }

    return (
      <LoadingScreen 
        message={currentMessage}
        progress={progress >= 100 ? 100 : progress}
        showProgress={true}
      />
    );
  }

  return (
    <>
      <div 
        className="relative bg-cover bg-no-repeat overflow-hidden"
        style={{
          backgroundImage: assets.backgroundUrl ? `url(${assets.backgroundUrl})` : 'linear-gradient(to bottom right, rgb(254 240 238), rgb(252 231 243), rgb(243 232 255))',
          backgroundPosition: isMobile ? 'center bottom' : 'center center',
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: '100vw',
          zIndex: -1
        }}
      >
        </div>
      <div className="relative min-h-screen w-full" style={{ zIndex: 1 }}>
        <div className="relative h-full w-full pt-4">
        {/* Login Calendar Button - Top Left */}
        <LoginCalendar />
        
        {/* Total All-Time Points Display - Top Center */}
        <div 
          onClick={() => {
            console.log('🏆 Points display clicked!');
            setShowPoints(true);
          }}
          className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 text-white px-6 py-3 rounded-full shadow-2xl cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-3xl z-10 border-2 border-white"
        >
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <div className="text-center">
              <div className="text-lg font-bold">
                {allTimePoints !== null ? allTimePoints.toLocaleString() : 'Loading...'}
              </div>
              <div className="text-xs opacity-90">Total Points</div>
            </div>
          </div>
        </div>
        
        {/* Top buttons - Larger size */}
        <button
          onClick={handleLogout}
          className="absolute top-4 right-4 md:top-6 md:right-6 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-3 md:p-4 lg:p-5 rounded-full transition-all duration-200 shadow-lg z-10 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-red-300"
          title="Logout"
        >
          <svg className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>

        <button
          onClick={() => hasLoggedInToday && !hasCompletedToday && navigate('/quiz')}
          disabled={!hasLoggedInToday || hasCompletedToday || quizLoading}
          className={`absolute top-20 right-4 md:top-28 md:right-6 p-3 md:p-4 lg:p-5 rounded-full transition-all duration-200 shadow-lg z-10 focus:outline-none focus:ring-4 ${
            hasCompletedToday 
              ? 'bg-gradient-to-r from-blue-400 to-blue-500 text-white cursor-not-allowed opacity-90'
              : !hasLoggedInToday || quizLoading
              ? 'bg-gradient-to-r from-gray-400 to-gray-500 text-gray-300 cursor-not-allowed opacity-75'
              : 'bg-gradient-to-r from-whiskers-500 to-cat-500 hover:from-whiskers-600 hover:to-cat-600 text-white transform hover:scale-110 focus:ring-whiskers-300 animate-pulse-slow'
          }`}
          title={
            quizLoading ? "Memuat status quiz..." :
            !hasLoggedInToday ? "Silakan login terlebih dahulu untuk mengakses quiz" :
            hasCompletedToday ? "Quiz Kesehatan Mental - Sudah selesai hari ini ✓" : 
            "Quiz Kesehatan Mental - Belum selesai hari ini"
          }
        >
          <div className="relative">
            {hasCompletedToday ? (
              // Checkmark icon when completed
              <svg className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : !hasLoggedInToday ? (
              // Lock icon when not logged in
              <svg className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            ) : (
              // Question mark icon when logged in but quiz not completed
              <svg className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {hasLoggedInToday && !hasCompletedToday && !quizLoading && (
              <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce">
                !
              </div>
            )}
          </div>
        </button>

        {/* Game Button - Bottom Left with responsive text */}
        <button
          onClick={() => navigate('/game')}
          className="fixed bottom-6 left-6 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white p-4 rounded-full transition-all duration-200 shadow-lg z-20 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-purple-300"
          title={hasCompletedGameToday ? "Game Pernafasan - Sudah dimainkan hari ini" : "Game Pernafasan - Belum dimainkan hari ini"}
        >
          <div className="flex items-center gap-2">
            <div className="relative">
              {/* Game Console Icon */}
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2H6zm1 2a1 1 0 000 2h6a1 1 0 100-2H7zm6 7a1 1 0 11-2 0 1 1 0 012 0zm-3 3a1 1 0 11-2 0 1 1 0 012 0zm-3-3a1 1 0 11-2 0 1 1 0 012 0zm3-3a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
              </svg>
              {/* Alert indicator when game not completed today */}
              {!hasCompletedGameToday && !gameLoading && (
                <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce">
                  !
                </div>
              )}
            </div>
            <span className="hidden md:inline font-bold">Game</span>
          </div>
        </button>

        {/* Cat and Bubble Container - Fixed to bottom center above chat button */}
        <div className="fixed bottom-4 md:bottom-[-76px] left-1/2 transform -translate-x-1/2 z-10">
          <div className="relative">

            {/* Cat and Bubble Container - Same position, different layers */}
            <div className="relative flex justify-center items-center">
              {/* Cat Animation Container - Background layer (z-10) */}
              <div className="w-96 h-96 sm:w-[450px] sm:h-[450px] md:w-[550px] md:h-[550px] lg:w-[650px] lg:h-[650px] xl:w-[750px] xl:h-[750px] flex items-center justify-center relative z-10">
                {assets.videoUrl ? (
                  <img
                    src={assets.videoUrl}
                    alt="Cat Animation"
                    className="w-full h-full object-contain cursor-pointer hover:scale-105 transition-transform duration-200"
                    onClick={handleCatTap}
                    onLoad={handleCatImageLoad}
                    onError={handleCatImageError}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100/20 rounded-lg">
                    <div className="text-center">
                      <div className="text-4xl md:text-6xl lg:text-8xl mb-4 animate-bounce">🐱</div>
                      <p className="text-white/70 font-semibold text-sm md:text-base">Gambar tidak tersedia</p>
                      {errors.length > 0 && (
                        <button
                          onClick={retry}
                          className="mt-2 px-3 py-2 md:px-4 md:py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white text-xs md:text-sm transition-all"
                        >
                          Coba Lagi
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Speech Bubble - Overlapping on top layer (z-20) with more offset */}
              {showBubble && (
                <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
<div className="max-w-xs md:max-w-md mx-auto relative -mt-80 md:-mt-96 lg:-mt-112">
                    <div className="relative bg-gradient-to-br from-amber-50/95 to-orange-50/95 backdrop-blur-sm rounded-3xl shadow-2xl p-4 md:p-6 border-4 border-amber-300 animate-bounce-in">
                      <div className="text-center">
                        <p className="text-sm md:text-base lg:text-lg font-bold text-amber-900 font-cat leading-tight">
                          {currentQuote}
                        </p>
                      </div>
                      {/* Speech bubble tail with brown-orange theme */}
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                        {/* Outer border triangle */}
                        <div className="w-0 h-0 border-l-[16px] border-r-[16px] border-t-[16px] md:border-l-[20px] md:border-r-[20px] md:border-t-[20px] border-l-transparent border-r-transparent border-t-amber-300"></div>
                        {/* Inner triangle with gradient background */}
                        <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[14px] md:border-l-[18px] md:border-r-[18px] md:border-t-[18px] border-l-transparent border-r-transparent border-t-amber-50 absolute top-[-15px] md:top-[-19px] left-1/2 transform -translate-x-1/2"></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Chat Button - Bottom Center with responsive text */}
        <button
          onClick={() => setShowChatbot(true)}
          className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-amber-300 z-10"
          title="Chat dengan Nekomo AI"
        >
          <div className="flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span className="hidden md:inline font-bold">Chat</span>
          </div>
        </button>


        {/* Historical Button - Bottom Right with responsive text */}
        <button
          onClick={openHistoricalModal}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-green-300 z-10"
          title="View 7-Day Mental Health History"
        >
          <div className="flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <span className="hidden md:inline font-bold">History</span>
          </div>
        </button>
      </div>
      </div>

      {/* Historical Modal with brown-orange-yellow theme */}
      {showHistoricalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-amber-300">
            <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-6 rounded-t-3xl">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold font-cat mb-2">📊 7-Day Mental Health History</h2>
                  <p className="text-amber-100">Track your progress over the last 7 days</p>
                </div>
                <button
                  onClick={closeHistoricalModal}
                  className="text-white hover:text-amber-200 transition-colors duration-200 p-2 rounded-full hover:bg-white/20"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {chartLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-amber-700 font-cat font-semibold">Loading historical data...</p>
                  </div>
                </div>
              ) : historicalData.length > 0 ? (
                <>
                  {/* Average Scores Summary */}
                  {(() => {
                    const averages = calculateHistoricalAverages();
                    return (
                      <div className="mb-6 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200">
                        <h3 className="text-lg font-bold text-amber-800 mb-3">📈 Average Scores (7 Days)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                          <div className="bg-gradient-to-br from-white to-amber-50 p-3 rounded-lg shadow-lg border border-amber-200">
                            <div className="text-2xl font-bold text-amber-800">{averages.depression}</div>
                            <div className="text-sm text-amber-600 font-semibold">Depression</div>
                            <div className="text-xs font-semibold" style={{ color: getCategoryColor(getScoreWithCategory(averages.depression, 'depression').category) }}>
                              {getScoreWithCategory(averages.depression, 'depression').category}
                            </div>
                          </div>
                          <div className="bg-gradient-to-br from-white to-orange-50 p-3 rounded-lg shadow-lg border border-orange-200">
                            <div className="text-2xl font-bold text-orange-700">{averages.anxiety}</div>
                            <div className="text-sm text-orange-600 font-semibold">Anxiety</div>
                            <div className="text-xs font-semibold" style={{ color: getCategoryColor(getScoreWithCategory(averages.anxiety, 'anxiety').category) }}>
                              {getScoreWithCategory(averages.anxiety, 'anxiety').category}
                            </div>
                          </div>
                          <div className="bg-gradient-to-br from-white to-yellow-50 p-3 rounded-lg shadow-lg border border-yellow-200">
                            <div className="text-2xl font-bold text-yellow-700">{averages.stress}</div>
                            <div className="text-sm text-yellow-600 font-semibold">Stress</div>
                            <div className="text-xs font-semibold" style={{ color: getCategoryColor(getScoreWithCategory(averages.stress, 'stress').category) }}>
                              {getScoreWithCategory(averages.stress, 'stress').category}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                  
                  {/* Chart Container with brown-orange theme */}
                  <div className="bg-gradient-to-br from-white to-amber-50/50 p-4 rounded-xl shadow-lg border border-amber-200">
                    <div className="h-64 md:h-80">
                      <canvas id="historicalChart" className="w-full h-full"></canvas>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📊</div>
                  <h3 className="text-xl font-bold text-amber-800 mb-2">No Historical Data</h3>
                  <p className="text-amber-600 font-semibold">Complete daily quizzes to build your mental health history.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Popup with brown-orange theme */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-white to-amber-50 rounded-3xl shadow-2xl p-8 max-w-md w-full border-4 border-amber-300">
            <div className="text-center">
              <div className="text-6xl mb-4">🐱</div>
              <h2 className="text-2xl font-bold text-amber-900 font-cat mb-4">
                Apakah Anda yakin ingin logout?
              </h2>
              <p className="text-amber-700 font-cat mb-6 font-semibold">
                Anda akan keluar dari akun dan kembali ke halaman login
              </p>
              
              <div className="flex gap-4 justify-center">
                <button
                  onClick={cancelLogout}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-3 px-6 rounded-xl transition-all duration-200 font-cat"
                >
                  Batal
                </button>
                <button
                  onClick={confirmLogout}
                  className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 font-cat"
                >
                  Oke, Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Points Modal */}
      {showPoints && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-4 border-amber-300">
            <div className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white p-6 rounded-t-3xl">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold font-cat mb-2">🏆 Nekomo Points System</h2>
                  <p className="text-yellow-100">Sistem poin berdasarkan aktivitas harian Anda!</p>
                </div>
                <button
                  onClick={() => setShowPoints(false)}
                  className="text-white hover:text-yellow-200 transition-colors duration-200 p-2 rounded-full hover:bg-white/20"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <PointsDisplay />
            </div>
          </div>
        </div>
      )}

      {/* Chatbot Modal */}
      <ChatbotModal 
        isOpen={showChatbot} 
        onClose={() => setShowChatbot(false)} 
      />
    </>
  );
};
