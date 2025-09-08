interface LoadingScreenProps {
  message?: string;
  progress?: number;
  showProgress?: boolean;
}

export const LoadingScreen = ({ 
  message = "Memuat...", 
  progress,
  showProgress = false 
}: LoadingScreenProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
      <div className="text-center">
        <div className="relative">
          {/* Main spinner */}
          <div className="animate-spin rounded-full h-32 w-32 border-b-4 border-purple-600 mx-auto"></div>
          
          {/* Inner cat face */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-4xl animate-bounce">🐱</div>
          </div>
        </div>
        
        <p className="mt-6 text-lg text-gray-600 font-semibold">{message}</p>
        
        {showProgress && typeof progress === 'number' && (
          <div className="mt-4 w-64 bg-gray-200 rounded-full h-2 mx-auto">
            <div 
              className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            ></div>
          </div>
        )}
        
        {showProgress && typeof progress === 'number' && (
          <p className="mt-2 text-sm text-gray-500">{Math.round(progress)}%</p>
        )}
        
        {/* Loading dots animation */}
        <div className="flex justify-center space-x-1 mt-4">
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-0"></div>
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-75"></div>
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-150"></div>
        </div>
      </div>
    </div>
  );
};