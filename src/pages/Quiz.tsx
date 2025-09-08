import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { questions, type QuizResult } from '../types/quiz';
import { useQuizStatus } from '../hooks/useQuizStatus';
import { calculateFinalScores } from '../utils/dass21';
import type { FinalScore } from '../types/dailyTracker';

const options = [
  { value: 0, label: 'Tidak', color: 'from-green-400 to-green-500' },
  { value: 1, label: 'Kadang', color: 'from-yellow-400 to-yellow-500' },
  { value: 2, label: 'Sering', color: 'from-orange-400 to-orange-500' },
  { value: 3, label: 'Setiap Hari', color: 'from-red-400 to-red-500' }
];

const getLevel = (score: number, type: 'depression' | 'anxiety' | 'stress'): string => {
  const thresholds = {
    depression: { normal: 9, mild: 13, moderate: 20, severe: 27 },
    anxiety: { normal: 7, mild: 9, moderate: 14, severe: 19 },
    stress: { normal: 14, mild: 18, moderate: 25, severe: 33 }
  };

  const threshold = thresholds[type];
  
  if (score <= threshold.normal) return 'Normal';
  if (score <= threshold.mild) return 'Ringan';
  if (score <= threshold.moderate) return 'Sedang';
  if (score <= threshold.severe) return 'Berat';
  return 'Sangat Berat';
};

export const Quiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>(new Array(21).fill(-1));
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<QuizResult | null>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const navigate = useNavigate();
  const { markQuizCompleted } = useQuizStatus();

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = value;
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setTimeout(() => setCurrentQuestion(currentQuestion + 1), 300);
    } else {
      calculateResults(newAnswers);
    }
  };

  const calculateResults = async (finalAnswers: number[]) => {
    try {
      // Calculate final scores using the new utility function
      const finalScore: FinalScore = calculateFinalScores(finalAnswers);

      // Create QuizResult for UI display (backward compatibility)
      const result: QuizResult = {
        depression: finalScore.depression,
        anxiety: finalScore.anxiety,
        stress: finalScore.stress,
        depressionLevel: getLevel(finalScore.depression, 'depression'),
        anxietyLevel: getLevel(finalScore.anxiety, 'anxiety'),
        stressLevel: getLevel(finalScore.stress, 'stress')
      };

      setResults(result);
      setShowResults(true);
      
      // Mark quiz as completed for today with finalScore
      const today = new Date().getDate().toString().padStart(2, '0');
      await markQuizCompleted(today, finalScore);
      
      console.log('✅ Quiz completed with scores:', finalScore);
    } catch (error) {
      console.error('❌ Error calculating/saving quiz results:', error);
    }
  };

  const goToPrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleClose = () => {
    if (!showResults) {
      setShowExitConfirm(true);
    } else {
      navigate('/dashboard');
    }
  };

  const confirmExit = () => {
    navigate('/dashboard');
  };

  const cancelExit = () => {
    setShowExitConfirm(false);
  };

  if (showResults && results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cat-50 via-whiskers-50 to-cat-100 bg-cat-pattern py-4 sm:py-8 px-2 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-8 border-2 sm:border-4 border-cat-200 relative">
            <button
              onClick={handleClose}
              className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-red-500 hover:bg-red-600 text-white p-2 sm:p-3 rounded-full transition-all duration-200 shadow-lg z-10 transform hover:scale-110"
              title="Tutup"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-4xl font-bold text-cat-800 font-cat mb-4">
                🎯 Hasil Quiz Kesehatan Mental
              </h1>
              <p className="text-cat-600 font-cat text-base sm:text-lg">
                Berikut adalah hasil evaluasi kondisi mental Anda
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border-2 border-blue-200">
                <div className="text-center">
                  <div className="text-4xl mb-3">😢</div>
                  <h3 className="text-xl font-bold text-blue-800 font-cat mb-2">Depresi</h3>
                  <div className="text-3xl font-bold text-blue-700 mb-2">{results.depression}</div>
                  <div className={`inline-block px-4 py-2 rounded-full text-white font-semibold ${
                    results.depressionLevel === 'Normal' ? 'bg-green-500' :
                    results.depressionLevel === 'Ringan' ? 'bg-yellow-500' :
                    results.depressionLevel === 'Sedang' ? 'bg-orange-500' :
                    results.depressionLevel === 'Berat' ? 'bg-red-500' : 'bg-red-700'
                  }`}>
                    {results.depressionLevel}
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl p-6 border-2 border-yellow-200">
                <div className="text-center">
                  <div className="text-4xl mb-3">😰</div>
                  <h3 className="text-xl font-bold text-yellow-800 font-cat mb-2">Kecemasan</h3>
                  <div className="text-3xl font-bold text-yellow-700 mb-2">{results.anxiety}</div>
                  <div className={`inline-block px-4 py-2 rounded-full text-white font-semibold ${
                    results.anxietyLevel === 'Normal' ? 'bg-green-500' :
                    results.anxietyLevel === 'Ringan' ? 'bg-yellow-500' :
                    results.anxietyLevel === 'Sedang' ? 'bg-orange-500' :
                    results.anxietyLevel === 'Berat' ? 'bg-red-500' : 'bg-red-700'
                  }`}>
                    {results.anxietyLevel}
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-6 border-2 border-red-200">
                <div className="text-center">
                  <div className="text-4xl mb-3">😤</div>
                  <h3 className="text-xl font-bold text-red-800 font-cat mb-2">Stres</h3>
                  <div className="text-3xl font-bold text-red-700 mb-2">{results.stress}</div>
                  <div className={`inline-block px-4 py-2 rounded-full text-white font-semibold ${
                    results.stressLevel === 'Normal' ? 'bg-green-500' :
                    results.stressLevel === 'Ringan' ? 'bg-yellow-500' :
                    results.stressLevel === 'Sedang' ? 'bg-orange-500' :
                    results.stressLevel === 'Berat' ? 'bg-red-500' : 'bg-red-700'
                  }`}>
                    {results.stressLevel}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-cat-100 rounded-2xl p-6 mb-8">
              <h3 className="text-xl font-bold text-cat-800 font-cat mb-4 text-center">
                💝 Catatan Penting
              </h3>
              <div className="text-cat-700 font-cat space-y-2">
                <p>• Quiz ini bukan pengganti konsultasi profesional dengan dokter atau psikolog</p>
                <p>• Jika Anda mengalami kesulitan emosional yang signifikan, hubungi tenaga kesehatan mental</p>
                <p>• Hasil ini dapat membantu Anda memahami kondisi mental saat ini</p>
                <p>• Ingatlah bahwa mencari bantuan adalah tanda kekuatan, bukan kelemahan</p>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => navigate('/dashboard')}
                className="bg-gradient-to-r from-cat-500 to-whiskers-500 hover:from-cat-600 hover:to-whiskers-600 text-white font-bold py-4 px-8 rounded-2xl shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cat-300 font-cat"
              >
                🏠 Kembali ke Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-cat-50 via-whiskers-50 to-cat-100 bg-cat-pattern py-4 sm:py-8 px-2 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-8 border-2 sm:border-4 border-cat-200 relative">
            <button
              onClick={handleClose}
              className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-red-500 hover:bg-red-600 text-white p-2 sm:p-3 rounded-full transition-all duration-200 shadow-lg z-10 transform hover:scale-110"
              title="Tutup"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="mb-6 sm:mb-8">
              <div className="text-center mb-4">
                <h1 className="text-2xl sm:text-3xl font-bold text-cat-800 font-cat">
                  🧠 Quiz Kesehatan Mental
                </h1>
              </div>
            
            <div className="w-full bg-cat-200 rounded-full h-3 mb-6">
              <div 
                className="bg-gradient-to-r from-cat-500 to-whiskers-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-6 sm:mb-8">
            <div className="bg-cat-100 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8">
              <p className="text-base sm:text-lg text-cat-700 font-cat leading-relaxed">
                Seberapa sering Anda mengalami hal berikut dalam <strong>seminggu terakhir</strong>?
              </p>
            </div>

            <div className="bg-gradient-to-br from-white to-cat-50 rounded-xl sm:rounded-2xl p-4 sm:p-8 border-2 border-cat-300 mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-cat-800 font-cat mb-6 text-center leading-tight">
                {questions[currentQuestion].text}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {options.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleAnswer(option.value)}
                    className={`p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cat-300 ${
                      answers[currentQuestion] === option.value
                        ? `bg-gradient-to-r ${option.color} text-white scale-105`
                        : 'bg-white hover:bg-cat-50 text-cat-700 border-2 border-cat-200'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-xl sm:text-2xl font-bold font-cat mb-2">{option.value}</div>
                      <div className="text-sm sm:text-base font-semibold font-cat">{option.label}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
              <button
                onClick={goToPrevious}
                disabled={currentQuestion === 0}
                className="w-full sm:w-auto bg-gray-300 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 font-bold py-3 px-4 sm:px-6 rounded-xl transition-all duration-200 font-cat text-sm sm:text-base"
              >
                ← Sebelumnya
              </button>

              <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0">
                <div className="flex justify-center space-x-1 sm:space-x-2">
                  {questions.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-200 ${
                        index === currentQuestion
                          ? 'bg-cat-500 scale-125'
                          : answers[index] !== -1
                          ? 'bg-whiskers-400'
                          : 'bg-cat-200'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-cat-600 font-cat text-base sm:text-lg font-semibold sm:ml-8">
                  {currentQuestion + 1} / {questions.length}
                </div>
              </div>

              <div className="w-0 sm:w-24"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Exit Confirmation Popup */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border-4 border-cat-200">
            <div className="text-center">
              <div className="text-6xl mb-4">🐱</div>
              <h2 className="text-2xl font-bold text-cat-800 font-cat mb-4">
                Yakin ingin keluar?
              </h2>
              <p className="text-cat-600 font-cat mb-6">
                Progres quiz Anda akan hilang dan harus dimulai dari awal lagi
              </p>
              
              <div className="flex gap-4 justify-center">
                <button
                  onClick={cancelExit}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-3 px-6 rounded-xl transition-all duration-200 font-cat"
                >
                  Batal
                </button>
                <button
                  onClick={confirmExit}
                  className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 font-cat"
                >
                  Oke, Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};