import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Store, User, Moon, Shield, Bell } from 'lucide-react';

export const Settings = () => {
  const { settings, updateSettings, currentUser, isDarkMode, toggleDarkMode } = useStore();
  const [formData, setFormData] = useState({
    name: settings.name,
    address: settings.address,
    whatsapp: settings.whatsapp,
    taxRate: settings.taxRate.toString(),
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      updateSettings({
        ...formData,
        taxRate: Number(formData.taxRate),
      });
      setIsSaving(false);
      alert('Pengaturan berhasil disimpan!');
    }, 800);
  };

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Pengaturan Sistem</h1>
        <p className="text-gray-500 dark:text-gray-400">Kelola preferensi toko dan profil pengguna Anda.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar Settings */}
        <div className="md:col-span-1 space-y-2">
          <button className="w-full flex items-center space-x-3 p-3 bg-white dark:bg-dark border border-primary text-primary dark:text-primary rounded-xl font-medium shadow-sm transition-colors text-left">
            <Store size={20} />
            <span>Profil Toko</span>
          </button>
          <button className="w-full flex items-center space-x-3 p-3 bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl font-medium transition-colors text-left">
            <User size={20} />
            <span>Akun Saya</span>
          </button>
          <button className="w-full flex items-center space-x-3 p-3 bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl font-medium transition-colors text-left">
            <Bell size={20} />
            <span>Notifikasi</span>
          </button>
          <button className="w-full flex items-center space-x-3 p-3 bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl font-medium transition-colors text-left">
            <Shield size={20} />
            <span>Keamanan</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Informasi Bisnis</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Toko</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alamat Lengkap</label>
                <textarea 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  rows={3}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none transition-all resize-none"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nomor WhatsApp</label>
                  <input 
                    type="text" 
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pajak / PB1 (%)</label>
                  <input 
                    type="number" 
                    value={formData.taxRate}
                    onChange={(e) => setFormData({...formData, taxRate: e.target.value})}
                    min="0"
                    max="100"
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none transition-all"
                    required
                  />
                </div>
              </div>
              
              <div className="pt-4 flex justify-end">
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-md disabled:opacity-70"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Tampilan & Preferensi</h2>
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-dark text-white rounded-lg dark:bg-primary">
                  <Moon size={20} />
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-white">Dark Mode</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Gunakan tema gelap untuk mengurangi silau</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={isDarkMode}
                  onChange={toggleDarkMode}
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
          
          <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Profil Pengguna Saat Ini</h2>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-white text-2xl font-bold">
                {currentUser?.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-lg text-gray-800 dark:text-white">{currentUser?.name}</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{currentUser?.email}</p>
                <span className="inline-block mt-1 px-2 py-1 bg-primary/10 text-primary rounded text-xs font-semibold uppercase">
                  Role: {currentUser?.role}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
