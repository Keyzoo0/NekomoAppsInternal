import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Email dan password harus diisi');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (error) {
      setError('Email atau password salah');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cat-50 via-whiskers-50 to-cat-100 bg-cat-pattern flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-cat-500 rounded-full flex items-center justify-center mb-6 shadow-lg animate-bounce-slow">
            <span className="text-3xl">🐱</span>
          </div>
          <h2 className="text-4xl font-bold text-cat-800 font-cat">
            Selamat Datang di Web Nekomo 
          </h2>
          <p className="mt-3 text-cat-600 font-cat">
            Nekomo akan membantu mangatasi anxiety anda 🐾
          </p>
        </div>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-cat-200">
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
                  className="w-full px-4 py-3 border-2 border-cat-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-cat-200 focus:border-cat-500 transition-all duration-300 placeholder-cat-400 bg-white/70"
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
                  className="w-full px-4 py-3 border-2 border-cat-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-cat-200 focus:border-cat-500 transition-all duration-300 placeholder-cat-400 bg-white/70"
                  placeholder="Password rahasia Anda"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 text-center">
                <span className="text-red-700 font-semibold">😿 {error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cat-500 to-whiskers-500 hover:from-cat-600 hover:to-whiskers-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cat-300 disabled:opacity-50 disabled:cursor-not-allowed font-cat"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Masuk... 🐱
                </span>
              ) : (
                '🚪 Masuk ke Nekomo'
              )}
            </button>

            <div className="text-center pt-4 space-y-3">
              <div>
                <Link 
                  to="/forgot-password" 
                  className="text-sm font-semibold text-orange-600 hover:text-orange-700 transition-colors duration-200 underline decoration-2 decoration-orange-300 hover:decoration-orange-500"
                >
                  🔑 Lupa Password?
                </Link>
              </div>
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
            ✨ Siap Membantu Menenangkan Kecemasan ✨
          </p>
        </div>
      </div>
    </div>
  );
};