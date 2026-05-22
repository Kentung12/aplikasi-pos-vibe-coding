import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Utensils } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, currentUser } = useStore();
  const navigate = useNavigate();

  if (currentUser) {
    return <Navigate to="/pos" replace />;
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login logic, using email only for demo based on mockUsers
    const success = login(email);
    if (success) {
      navigate('/pos');
    } else {
      setError('Email tidak ditemukan. Gunakan admin@masjoni.com atau kasir@masjoni.com');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-dark p-8 rounded-2xl shadow-xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4 shadow-lg shadow-primary/30">
            <Utensils className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white text-center">Ayam Penyet<br/>Mas Joni POS</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm text-center">Masuk ke akun Anda untuk melanjutkan</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-600 rounded-lg text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email / Username</label>
            <input 
              type="text" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-dark-light rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none transition-colors"
              placeholder="admin@masjoni.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kata Sandi</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-dark-light rounded-lg focus:ring-2 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none transition-colors"
              placeholder="••••••••"
              required
            />
          </div>
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center text-gray-600 dark:text-gray-400">
              <input type="checkbox" className="mr-2 rounded text-primary focus:ring-primary" />
              Ingat saya
            </label>
            <a href="#" className="text-primary hover:underline font-medium">Lupa sandi?</a>
          </div>
          <button 
            type="submit" 
            className="w-full bg-primary hover:bg-primary-dark text-white font-medium py-2.5 rounded-lg transition-colors shadow-md shadow-primary/20"
          >
            Masuk
          </button>
        </form>
        
        <div className="mt-6 text-center text-xs text-gray-400">
          <p>Demo Admin: admin@masjoni.com | pass: (apa saja)</p>
          <p>Demo Kasir: kasir@masjoni.com | pass: (apa saja)</p>
        </div>
      </div>
    </div>
  );
};
