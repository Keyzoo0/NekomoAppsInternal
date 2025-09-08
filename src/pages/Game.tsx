import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useDailyTracker } from '../hooks/useDailyTracker';
import { useMotivationalQuotes } from '../hooks/useMotivationalQuotes';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';

export const Game = () => {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const { updateGameStatus } = useDailyTracker();
  const { getRandomQuote } = useMotivationalQuotes();
  
  const [gameCompleted, setGameCompleted] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [completionQuote, setCompletionQuote] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const loadVideoUrl = async () => {
      try {
        console.log('🎮 [GAME DEBUG] Starting video loading process...');
        console.log('🎮 [GAME DEBUG] User:', userData?.email || 'No user');
        
        const storage = getStorage();
        console.log('🎮 [GAME DEBUG] Firebase Storage instance created');
        
        const videoPath = 'AssetsGame/VideoGamePernafasan.mp4';
        console.log('🎮 [GAME DEBUG] Video path:', videoPath);
        
        const videoRef = ref(storage, videoPath);
        console.log('🎮 [GAME DEBUG] Storage reference created for:', videoPath);
        
        console.log('🎮 [GAME DEBUG] Attempting to get download URL...');
        const url = await getDownloadURL(videoRef);
        console.log('✅ [GAME DEBUG] Video URL obtained successfully:', url);
        
        // Parse and reconstruct URL for better compatibility
        const urlObj = new URL(url);
        console.log('🎮 [GAME DEBUG] URL Host:', urlObj.host);
        console.log('🎮 [GAME DEBUG] URL Path:', urlObj.pathname);
        console.log('🎮 [GAME DEBUG] URL Token:', urlObj.searchParams.get('token'));
        
        setVideoUrl(url);
        setInitialLoadComplete(true);
        console.log('✅ [GAME DEBUG] Video URL set, waiting for video events...');
        
        // Set a fallback timeout in case video events don't fire
        setTimeout(() => {
          console.log('⏰ [GAME DEBUG] Timeout fallback - completing initial load');
        }, 15000); // 15 seconds timeout
        
      } catch (error) {
        console.error('❌ [GAME DEBUG] Error loading video:', error);
        console.error('❌ [GAME DEBUG] Error type:', (error as any).constructor?.name);
        console.error('❌ [GAME DEBUG] Error code:', (error as any).code);
        console.error('❌ [GAME DEBUG] Error message:', (error as any).message);
        
        if ((error as any).code) {
          switch((error as any).code) {
            case 'storage/object-not-found':
              console.error('❌ [GAME DEBUG] File not found in Firebase Storage');
              break;
            case 'storage/unauthorized':
              console.error('❌ [GAME DEBUG] Unauthorized access - check Firebase rules');
              break;
            case 'storage/canceled':
              console.error('❌ [GAME DEBUG] Request was canceled');
              break;
            case 'storage/unknown':
              console.error('❌ [GAME DEBUG] Unknown error occurred');
              break;
            default:
              console.error('❌ [GAME DEBUG] Unhandled error code:', (error as any).code);
          }
        }
        
        setVideoError(true);
        console.log('❌ [GAME DEBUG] Error state updated');
      }
    };

    console.log('🎮 [GAME DEBUG] Game component mounted, initiating video load');
    loadVideoUrl();
  }, [userData]);

  const handleVideoEnd = async () => {
    try {
      console.log('🎮 [GAME DEBUG] Video ended, processing completion...');
      
      // Close modal first
      setShowVideoModal(false);
      
      // Mark game as completed for today
      const today = new Date().getDate().toString().padStart(2, '0');
      console.log('🎮 [GAME DEBUG] Today date string:', today);
      
      console.log('🎮 [GAME DEBUG] Updating game status...');
      await updateGameStatus(today);
      console.log('✅ [GAME DEBUG] Game status updated successfully');
      
      // Set completion state and random quote
      const randomQuote = getRandomQuote();
      console.log('🎮 [GAME DEBUG] Random completion quote:', randomQuote);
      
      setGameCompleted(true);
      setCompletionQuote(randomQuote);
      console.log('✅ [GAME DEBUG] Game completion state updated');
      
    } catch (error) {
      console.error('❌ [GAME DEBUG] Error updating game status:', error);
      console.error('❌ [GAME DEBUG] Error details:', (error as any).message);
    }
  };

  const handleVideoPause = () => {
    console.log('⏸️ [GAME DEBUG] Video paused - checking if video ended');
    if (videoRef.current) {
      const video = videoRef.current;
      console.log('🎮 [GAME DEBUG] Video current time:', video.currentTime);
      console.log('🎮 [GAME DEBUG] Video duration:', video.duration);
      console.log('🎮 [GAME DEBUG] Video ended property:', video.ended);
      
      // Check if video is near the end (within 2 seconds) or actually ended
      // More generous threshold to handle buffering issues
      const timeRemaining = video.duration - video.currentTime;
      console.log('🎮 [GAME DEBUG] Time remaining:', timeRemaining);
      
      if (video.ended || (video.duration > 0 && timeRemaining <= 2)) {
        console.log('✅ [GAME DEBUG] Video appears to be finished, triggering completion');
        handleVideoEnd();
      } else {
        console.log('🎮 [GAME DEBUG] Video paused but not finished yet, waiting...');
      }
    }
  };

  const startGame = () => {
    console.log('🎮 [GAME DEBUG] Starting game - opening video modal');
    setShowVideoModal(true);
    // Auto-play video when modal opens
    setTimeout(() => {
      if (videoRef.current) {
        console.log('🎮 [GAME DEBUG] Auto-playing video...');
        console.log('🎮 [GAME DEBUG] Video muted:', videoRef.current.muted);
        console.log('🎮 [GAME DEBUG] Video ready state:', videoRef.current.readyState);
        videoRef.current.play().then(() => {
          console.log('✅ [GAME DEBUG] Video playing successfully');
        }).catch(error => {
          console.error('❌ [GAME DEBUG] Autoplay failed:', error);
          // Try with user interaction
          console.log('🎮 [GAME DEBUG] Trying manual play...');
        });
      }
    }, 500);
  };

  const handleBackToDashboard = () => {
    console.log('🎮 [GAME DEBUG] Navigating back to dashboard...');
    navigate('/dashboard');
  };

  // Don't show global loading screen, let component render with loading overlay instead
  // if (videoLoading) {
  //   console.log('🎮 [GAME DEBUG] Showing loading screen');
  //   return <LoadingScreen message="Memuat game pernafasan..." />;
  // }

  if (videoError) {
    console.log('❌ [GAME DEBUG] Showing error screen');
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Video Tidak Dapat Dimuat</h2>
          <p className="text-gray-600 mb-6">Maaf, terjadi kesalahan saat memuat video game pernafasan.</p>
          <button
            onClick={handleBackToDashboard}
            className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-3 px-6 rounded-2xl transition-all duration-300 transform hover:scale-105"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (gameCompleted) {
    console.log('✅ [GAME DEBUG] Showing completion screen');
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center">
          {/* Success Icon */}
          <div className="text-green-500 mb-6">
            <svg className="w-20 h-20 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>

          {/* Congratulations Message */}
          <h1 className="text-2xl md:text-3xl font-bold text-amber-900 mb-4">
            🎉 Selamat! 🎉
          </h1>
          
          <p className="text-lg font-semibold text-amber-800 mb-4">
            Anda telah menyelesaikan game pernafasan
          </p>
          
          <p className="text-base text-amber-700 mb-8">
            Semoga bisa mengurangi kecemasan kamu ❤️
          </p>

          {/* Random Motivational Quote */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 mb-8 border-2 border-amber-200">
            <div className="text-amber-600 mb-3">
              <svg className="w-8 h-8 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.832 2a1 1 0 00-.832.668l-1.11 3.33c-.033.1-.048.203-.046.306.002.204.035.402.098.593L7.57 13.67a1 1 0 001.664 0l1.628-6.773a2.493 2.493 0 00.098-.593c.002-.103-.013-.206-.046-.306l-1.11-3.33A1 1 0 009.168 2H7.832zM9 7a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-base font-medium text-amber-900 italic leading-relaxed">
              "{completionQuote}"
            </p>
          </div>

          {/* Back to Dashboard Button */}
          <button
            onClick={handleBackToDashboard}
            className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    );
  }

  console.log('🎮 [GAME DEBUG] Rendering main game interface');
  console.log('🎮 [GAME DEBUG] Video URL ready:', !!videoUrl);
  console.log('🎮 [GAME DEBUG] Game completed:', gameCompleted);
  
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
        {/* Header */}
        <div className="bg-white shadow-lg">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleBackToDashboard}
                  className="text-amber-600 hover:text-amber-800 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h1 className="text-2xl font-bold text-amber-900">Game Gelombang Pernafasan</h1>
              </div>
              <div className="text-amber-600">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            
            {/* Game Description */}
            <div className="p-8 text-center">
              <div className="mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">🌊 Teknik Pernafasan Menenangkan</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                  Ikuti panduan video pernafasan untuk membantu mengurangi stress dan kecemasan. 
                  Video akan berjalan otomatis dan memberikan motivasi setelah selesai.
                </p>
              </div>

              {/* Game Info Cards */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-l-4 border-blue-400">
                  <div className="flex items-center mb-3">
                    <svg className="w-6 h-6 text-blue-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <h3 className="font-semibold text-blue-900">Tips Bermain</h3>
                  </div>
                  <ul className="text-blue-800 space-y-2 text-sm text-left">
                    <li>• Cari tempat yang tenang dan nyaman</li>
                    <li>• Duduk dengan posisi yang rileks</li>
                    <li>• Ikuti instruksi pernafasan dalam video</li>
                    <li>• Fokus pada pernapasan Anda</li>
                  </ul>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-l-4 border-green-400">
                  <div className="flex items-center mb-3">
                    <svg className="w-6 h-6 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <h3 className="font-semibold text-green-900">Manfaat</h3>
                  </div>
                  <ul className="text-green-800 space-y-2 text-sm text-left">
                    <li>• Mengurangi stress dan kecemasan</li>
                    <li>• Meningkatkan fokus dan konsentrasi</li>
                    <li>• Menenangkan sistem saraf</li>
                    <li>• Mendapat motivasi harian</li>
                  </ul>
                </div>
              </div>

              {/* Start Game Button */}
              <button
                onClick={startGame}
                disabled={!initialLoadComplete}
                className={`px-8 py-4 rounded-2xl text-white font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg ${
                  initialLoadComplete 
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 cursor-pointer'
                    : 'bg-gray-400 cursor-not-allowed opacity-50'
                }`}
              >
                {initialLoadComplete ? '🎮 Mulai Game Pernafasan' : '⏳ Memuat Game...'}
              </button>
              
              <p className="text-sm text-gray-500 mt-4">
                Video akan diputar otomatis dalam modal popup
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal Popup */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl w-full">
            {/* Close Button */}
            <button
              onClick={() => setShowVideoModal(false)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 z-10"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Video Player - No controls, autoplay only */}
            {initialLoadComplete && (
              <div className="relative">
                <video
                  ref={videoRef}
                  src={videoUrl}
                  autoPlay
                  playsInline
                  muted
                  onEnded={handleVideoEnd}
                  onPlay={() => console.log('✅ [GAME DEBUG] Video started playing')}
                  onPause={handleVideoPause}
                  onLoadedData={() => console.log('✅ [GAME DEBUG] Video data loaded in modal')}
                  onTimeUpdate={() => {
                    if (videoRef.current) {
                      const video = videoRef.current;
                      // Log progress occasionally to help with debugging
                      if (Math.floor(video.currentTime) % 10 === 0) {
                        console.log(`🎮 [GAME DEBUG] Video progress: ${Math.floor(video.currentTime)}s / ${Math.floor(video.duration)}s`);
                      }
                    }
                  }}
                  className="w-full h-auto rounded-lg shadow-2xl"
                  style={{ maxHeight: '80vh' }}
                >
                  Browser Anda tidak mendukung video HTML5.
                </video>
                
                {/* Play button overlay if autoplay fails */}
                <div 
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 cursor-pointer"
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.play();
                    }
                  }}
                  id="playOverlay"
                  style={{ display: 'none' }}
                >
                  <div className="bg-white bg-opacity-20 rounded-full p-6">
                    <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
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