import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setError('Email harus diisi');
      return;
    }

    try {
      setError('');
      setMessage('');
      setLoading(true);
      
      console.log('🚀 Starting password reset process for:', email);
      console.log('⏰ Timestamp:', new Date().toISOString());
      
      await resetPassword(email);
      
      console.log('🎉 Password reset request completed successfully');
      setMessage(`Email reset password telah dikirim ke ${email}! Silakan cek inbox dan folder spam Anda 📧`);
      
    } catch (error: any) {
      console.error('❌ Reset password error in component:', error);
      console.error('🔍 Full error object:', JSON.stringify(error, null, 2));
      
      // Handle different error types
      switch (error.code) {
        case 'auth/user-not-found':
          setError('❌ Email tidak terdaftar dalam sistem. Pastikan email sudah terdaftar');
          console.log('🔍 User not found for email:', email);
          break;
        case 'auth/invalid-email':
          setError('❌ Format email tidak valid. Periksa kembali email Anda');
          console.log('🔍 Invalid email format:', email);
          break;
        case 'auth/too-many-requests':
          setError('⏰ Terlalu banyak percobaan. Coba lagi dalam beberapa menit');
          console.log('🔍 Rate limited for email:', email);
          break;
        case 'auth/network-request-failed':
          setError('🌐 Masalah koneksi internet. Periksa koneksi Anda');
          console.log('🔍 Network error for email:', email);
          break;
        case 'auth/configuration-not-found':
          setError('⚙️ Konfigurasi Firebase belum lengkap');
          console.log('🔍 Firebase configuration issue');
          break;
        default:
          setError(`❌ Terjadi kesalahan: ${error.message || 'Silakan coba lagi'}`);
          console.log('🔍 Unknown error for email:', email, 'Error:', error);
      }
    } finally {
      setLoading(false);
      console.log('🏁 Password reset process finished');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cat-50 via-whiskers-50 to-cat-100 bg-cat-pattern flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center mb-6 shadow-lg animate-bounce-slow">
            <span className="text-3xl">🔑</span>
          </div>
          <h2 className="text-4xl font-bold text-cat-800 font-cat">
            Lupa Password?
          </h2>
          <p className="mt-3 text-cat-600 font-cat">
            Tidak masalah! Masukkan email Anda dan kami akan mengirim link untuk reset password 🐾
          </p>
        </div>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-cat-200">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-cat-700 mb-2">
                📧 Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="w-full px-4 py-3 border-2 border-cat-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-cat-200 focus:border-cat-500 transition-all duration-300 placeholder-cat-400 bg-white/70"
                placeholder="kucing@nekomo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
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
              className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-orange-300 disabled:opacity-50 disabled:cursor-not-allowed font-cat"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Mengirim... 📤
                </span>
              ) : (
                '🚀 Kirim Link Reset Password'
              )}
            </button>

            <div className="text-center pt-4 space-y-2">
              <p className="text-cat-600 font-cat">
                Sudah ingat password? {' '}
                <Link 
                  to="/login" 
                  className="font-bold text-cat-700 hover:text-whiskers-600 transition-colors duration-200 underline decoration-2 decoration-cat-300 hover:decoration-whiskers-400"
                >
                  🐱 Masuk di sini
                </Link>
              </p>
              <p className="text-cat-600 font-cat">
                Belum punya akun? {' '}
                <Link 
                  to="/register" 
                  className="font-bold text-cat-700 hover:text-whiskers-600 transition-colors duration-200 underline decoration-2 decoration-cat-300 hover:decoration-whiskers-400"
                >
                  🐾 Daftar di sini
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="text-center">
          <p className="text-cat-500 text-sm font-cat">
            ✨ Nekomo akan membantu Anda kembali ✨
          </p>
        </div>
      </div>
    </div>
  );
};