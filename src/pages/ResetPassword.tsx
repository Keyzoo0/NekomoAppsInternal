import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [validCode, setValidCode] = useState(false);
  
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { confirmPasswordReset } = useAuth();

  const oobCode = searchParams.get('oobCode');
  const mode = searchParams.get('mode');

  useEffect(() => {
    if (mode === 'resetPassword' && oobCode) {
      setValidCode(true);
    } else {
      setError('Link reset password tidak valid atau sudah kedaluwarsa');
    }
  }, [oobCode, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password || !confirmPassword) {
      setError('Semua field harus diisi');
      return;
    }

    if (password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password konfirmasi tidak cocok');
      return;
    }

    if (!oobCode) {
      setError('Kode reset password tidak valid');
      return;
    }

    try {
      setError('');
      setMessage('');
      setLoading(true);
      await confirmPasswordReset(oobCode, password);
      setMessage('Password berhasil diubah! Anda akan dialihkan ke halaman login...');
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
      
    } catch (error: any) {
      console.error('Confirm password reset error:', error);
      
      switch (error.code) {
        case 'auth/expired-action-code':
          setError('Link reset password sudah kedaluwarsa. Silakan minta link baru');
          break;
        case 'auth/invalid-action-code':
          setError('Link reset password tidak valid');
          break;
        case 'auth/weak-password':
          setError('Password terlalu lemah. Gunakan kombinasi huruf, angka, dan simbol');
          break;
        default:
          setError('Terjadi kesalahan. Silakan coba lagi');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!validCode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cat-50 via-whiskers-50 to-cat-100 bg-cat-pattern flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mb-6 shadow-lg">
              <span className="text-3xl">❌</span>
            </div>
            <h2 className="text-4xl font-bold text-cat-800 font-cat">
              Link Tidak Valid
            </h2>
            <p className="mt-3 text-cat-600 font-cat">
              Link reset password tidak valid atau sudah kedaluwarsa
            </p>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-cat-200 text-center">
            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
                <span className="text-red-700 font-semibold">😿 {error}</span>
              </div>
            )}
            
            <div className="space-y-4">
              <Link 
                to="/forgot-password" 
                className="inline-block w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-orange-300 font-cat"
              >
                🔑 Minta Link Baru
              </Link>
              <Link 
                to="/login" 
                className="inline-block w-full bg-gradient-to-r from-cat-500 to-whiskers-500 hover:from-cat-600 hover:to-whiskers-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cat-300 font-cat"
              >
                🚪 Kembali ke Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cat-50 via-whiskers-50 to-cat-100 bg-cat-pattern flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-lg animate-bounce-slow">
            <span className="text-3xl">🔐</span>
          </div>
          <h2 className="text-4xl font-bold text-cat-800 font-cat">
            Reset Password
          </h2>
          <p className="mt-3 text-cat-600 font-cat">
            Masukkan password baru untuk akun Anda 🐾
          </p>
        </div>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-cat-200">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-cat-700 mb-2">
                  🔒 Password Baru
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="w-full px-4 py-3 border-2 border-cat-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-cat-200 focus:border-cat-500 transition-all duration-300 placeholder-cat-400 bg-white/70"
                  placeholder="Password baru minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-cat-700 mb-2">
                  🔐 Konfirmasi Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  className="w-full px-4 py-3 border-2 border-cat-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-cat-200 focus:border-cat-500 transition-all duration-300 placeholder-cat-400 bg-white/70"
                  placeholder="Ulangi password baru"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 text-center">
                <span className="text-red-700 font-semibold">😿 {error}</span>
              </div>
            )}

            {message && (
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 text-center">
                <span className="text-green-700 font-semibold">✅ {message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-300 disabled:opacity-50 disabled:cursor-not-allowed font-cat"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Menyimpan... 💾
                </span>
              ) : (
                '🔄 Reset Password'
              )}
            </button>

            <div className="text-center pt-4">
              <p className="text-cat-600 font-cat">
                Sudah ingat password lama? {' '}
                <Link 
                  to="/login" 
                  className="font-bold text-cat-700 hover:text-whiskers-600 transition-colors duration-200 underline decoration-2 decoration-cat-300 hover:decoration-whiskers-400"
                >
                  🐱 Masuk di sini
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="text-center">
          <p className="text-cat-500 text-sm font-cat">
            ✨ Password baru untuk perjalanan baru ✨
          </p>
        </div>
      </div>
    </div>
  );
};