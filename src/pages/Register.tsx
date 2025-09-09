import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password || !nickname) {
      setError('Semua field harus diisi');
      return;
    }

    try {
      setError('');
      setSuccess('');
      setLoading(true);
      await register(email, password, nickname);
      
      // Show success message
      setSuccess('Registrasi berhasil! Silakan login dengan akun baru Anda.');
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (error) {
      setError('Gagal membuat akun. Silakan coba lagi.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-whiskers-50 via-cat-50 to-whiskers-100 bg-cat-pattern flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-whiskers-500 rounded-full flex items-center justify-center mb-6 shadow-lg animate-wiggle">
            <span className="text-3xl">😺</span>
          </div>
          <h2 className="text-4xl font-bold text-cat-800 font-cat">
            Bergabung dengan Nekomo
          </h2>
          <p className="mt-3 text-cat-600 font-cat">
            Buat akun baru dan temukan teman kucing virtual Anda 🌟
          </p>
        </div>
        
        <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-whiskers-200">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-cat-700 mb-2">
                  📧 Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full px-4 py-3 border-2 border-whiskers-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-whiskers-200 focus:border-whiskers-500 transition-all duration-300 placeholder-whiskers-400 bg-white/70"
                  placeholder="kucing@nekomo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-cat-700 mb-2">
                  🔐 Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="w-full px-4 py-3 border-2 border-whiskers-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-whiskers-200 focus:border-whiskers-500 transition-all duration-300 placeholder-whiskers-400 bg-white/70"
                  placeholder="Password yang aman"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              
              <div>
                <label htmlFor="nickname" className="block text-sm font-semibold text-cat-700 mb-2">
                  🐾 Nama Panggilan
                </label>
                <input
                  id="nickname"
                  name="nickname"
                  type="text"
                  required
                  className="w-full px-4 py-3 border-2 border-whiskers-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-whiskers-200 focus:border-whiskers-500 transition-all duration-300 placeholder-whiskers-400 bg-white/70"
                  placeholder="Nama panggilan kesayangan"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 text-center">
                <span className="text-red-700 font-semibold">😿 {error}</span>
              </div>
            )}

            {success && (
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 text-center">
                <span className="text-green-700 font-semibold">✅ {success}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-whiskers-500 to-cat-500 hover:from-whiskers-600 hover:to-cat-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-whiskers-300 disabled:opacity-50 disabled:cursor-not-allowed font-cat"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Membuat akun... 😸
                </span>
              ) : (
                '✨ Buat Akun Nekomo'
              )}
            </button>

            <div className="text-center pt-4">
              <p className="text-cat-600 font-cat">
                Sudah punya akun? {' '}
                <Link 
                  to="/login" 
                  className="font-bold text-cat-700 hover:text-whiskers-600 transition-colors duration-200 underline decoration-2 decoration-whiskers-300 hover:decoration-cat-400"
                >
                  🚪 Masuk di sini
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="text-center">
          <div className="flex justify-center space-x-2 mb-2">
            <span className="text-2xl animate-bounce">🐱</span>
            <span className="text-2xl animate-bounce" style={{animationDelay: '0.1s'}}>🧡</span>
            <span className="text-2xl animate-bounce" style={{animationDelay: '0.2s'}}>🐾</span>
          </div>
          <p className="text-whiskers-600 text-sm font-cat">
            ✨ Mulai perjalanan menenangkan bersama kucing virtual ✨
          </p>
        </div>
      </div>
    </div>
  );
};