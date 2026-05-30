import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { useUiStore } from '../store/useUiStore';
import {
  Store,
  User,
  Moon,
  Shield,
  Bell,
  CheckCircle,
  Lock,
  Eye,
  EyeOff,
  Trash2,
  UserPlus,
} from 'lucide-react';

const API_URL = 'http://localhost:3001';

type Tab = 'toko' | 'akun' | 'notifikasi' | 'keamanan';

type UserAccount = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'cashier';
  avatar?: string;
};

export const Settings = () => {
  const {
    settings,
    updateSettings,
    currentUser,
    isDarkMode,
    toggleDarkMode,
  } = useStore();

  const { showToast } = useUiStore();

  const [activeTab, setActiveTab] = useState<Tab>('toko');

  const [formData, setFormData] = useState({
    name: settings.name,
    address: settings.address,
    whatsapp: settings.whatsapp,
    taxRate: settings.taxRate.toString(),
  });

  const [isSaving, setIsSaving] = useState(false);

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'cashier',
  });

  const handleSaveToko = (e: React.FormEvent) => {
    e.preventDefault();

    setIsSaving(true);

    setTimeout(() => {
      updateSettings({
        ...formData,
        taxRate: Number(formData.taxRate),
      });

      setIsSaving(false);
      showToast('success', 'Pengaturan toko berhasil disimpan!');
    }, 800);
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users`);

      if (!response.ok) {
        throw new Error('Gagal mengambil data user');
      }

      const data = await response.json();

      setUsers(data);
    } catch (error) {
      console.error(error);
      showToast('error', 'Gagal mengambil data akun!');
    }
  };

  useEffect(() => {
    if (activeTab === 'akun' && currentUser?.role === 'admin') {
      fetchUsers();
    }
  }, [activeTab, currentUser?.role]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (currentUser?.role !== 'admin') {
      showToast('error', 'Hanya admin yang bisa membuat akun!');
      return;
    }

    if (newUserForm.password.length < 6) {
      showToast('error', 'Password minimal 6 karakter!');
      return;
    }

    try {
      setIsCreatingUser(true);

      const response = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUserForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Gagal membuat akun');
      }

      showToast('success', 'Akun berhasil dibuat!');

      setNewUserForm({
        name: '',
        email: '',
        password: '',
        role: 'cashier',
      });

      fetchUsers();
    } catch (error) {
      console.error(error);

      showToast(
        'error',
        error instanceof Error ? error.message : 'Gagal membuat akun!',
      );
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (id === currentUser?.id) {
      showToast('error', 'Akun yang sedang login tidak bisa dihapus!');
      return;
    }

    const confirmDelete = window.confirm(
      'Apakah Anda yakin ingin menghapus akun ini?',
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/api/users/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Gagal menghapus akun');
      }

      showToast('success', 'Akun berhasil dihapus!');
      fetchUsers();
    } catch (error) {
      console.error(error);
      showToast('error', 'Gagal menghapus akun!');
    }
  };

  const [notifSettings, setNotifSettings] = useState({
    stockAlert: true,
    dailyReport: false,
    newTransaction: true,
    soundEnabled: true,
  });

  const handleSaveNotif = () => {
    showToast('success', 'Preferensi notifikasi berhasil disimpan!');
  };

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showPass, setShowPass] = useState({
    current: false,
    newPass: false,
    confirm: false,
  });

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordForm.newPassword.length < 6) {
      showToast('error', 'Password baru minimal 6 karakter!');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('error', 'Konfirmasi password tidak cocok!');
      return;
    }

    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });

    showToast('success', 'Password berhasil diperbarui!');
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'toko', label: 'Profil Toko', icon: <Store size={20} /> },
    { id: 'akun', label: 'Akun Saya', icon: <User size={20} /> },
    { id: 'notifikasi', label: 'Notifikasi', icon: <Bell size={20} /> },
    { id: 'keamanan', label: 'Keamanan', icon: <Shield size={20} /> },
  ];

  const inputClass =
    'w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none transition-all';

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Pengaturan Sistem
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Kelola preferensi toko dan profil pengguna Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 p-3 rounded-xl font-medium transition-colors text-left ${
                activeTab === item.id
                  ? 'bg-white dark:bg-dark border border-primary text-primary shadow-sm'
                  : 'bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="md:col-span-2 space-y-6">
          {activeTab === 'toko' && (
            <>
              <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm">
                <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
                  Informasi Bisnis
                </h2>

                <form onSubmit={handleSaveToko} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Nama Toko
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Alamat Lengkap
                    </label>
                    <textarea
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          address: e.target.value,
                        })
                      }
                      rows={3}
                      className={`${inputClass} resize-none`}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Nomor WhatsApp
                      </label>
                      <input
                        type="text"
                        value={formData.whatsapp}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            whatsapp: e.target.value,
                          })
                        }
                        className={inputClass}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Pajak / PB1 (%)
                      </label>
                      <input
                        type="number"
                        value={formData.taxRate}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            taxRate: e.target.value,
                          })
                        }
                        min="0"
                        max="100"
                        className={inputClass}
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
                <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
                  Tampilan & Preferensi
                </h2>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-dark text-white rounded-lg dark:bg-primary">
                      <Moon size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white">
                        Dark Mode
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Gunakan tema gelap untuk mengurangi silau
                      </p>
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
            </>
          )}

          {activeTab === 'akun' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm space-y-6">
                <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                  Profil Pengguna
                </h2>

                <div className="flex items-center space-x-5">
                  <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                    {currentUser?.name.charAt(0)}
                  </div>

                  <div>
                    <p className="font-bold text-xl text-gray-800 dark:text-white">
                      {currentUser?.name}
                    </p>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      {currentUser?.email}
                    </p>
                    <span className="inline-block mt-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold uppercase">
                      {currentUser?.role === 'admin' ? 'Admin' : 'Kasir'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-100 dark:border-slate-700">
                  <div className="p-4 bg-gray-50 dark:bg-slate-800 rounded-xl">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Nama Lengkap
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-white">
                      {currentUser?.name}
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-slate-800 rounded-xl">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Email
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-white">
                      {currentUser?.email}
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-slate-800 rounded-xl">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Role / Jabatan
                    </p>
                    <p className="font-semibold text-gray-800 dark:text-white capitalize">
                      {currentUser?.role === 'admin' ? 'Admin' : 'Kasir'}
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-slate-800 rounded-xl">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      Status Akun
                    </p>
                    <div className="flex items-center space-x-2">
                      <CheckCircle size={16} className="text-green-500" />
                      <p className="font-semibold text-green-600 dark:text-green-400">
                        Aktif
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {currentUser?.role === 'admin' && (
                <>
                  <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-primary/10 text-primary rounded-lg">
                        <UserPlus size={20} />
                      </div>
                      <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                        Buat Akun Admin / Kasir
                      </h2>
                    </div>

                    <form onSubmit={handleCreateUser} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          value={newUserForm.name}
                          onChange={(e) =>
                            setNewUserForm({
                              ...newUserForm,
                              name: e.target.value,
                            })
                          }
                          className={inputClass}
                          required
                          placeholder="Contoh: Andi Kasir"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          value={newUserForm.email}
                          onChange={(e) =>
                            setNewUserForm({
                              ...newUserForm,
                              email: e.target.value,
                            })
                          }
                          className={inputClass}
                          required
                          placeholder="contoh@email.com"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Password
                          </label>
                          <input
                            type="password"
                            value={newUserForm.password}
                            onChange={(e) =>
                              setNewUserForm({
                                ...newUserForm,
                                password: e.target.value,
                              })
                            }
                            className={inputClass}
                            required
                            placeholder="Minimal 6 karakter"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Role
                          </label>
                          <select
                            value={newUserForm.role}
                            onChange={(e) =>
                              setNewUserForm({
                                ...newUserForm,
                                role: e.target.value,
                              })
                            }
                            className={inputClass}
                            required
                          >
                            <option value="cashier">Kasir</option>
                            <option value="admin">Admin</option>
                          </select>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button
                          type="submit"
                          disabled={isCreatingUser}
                          className="bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-md disabled:opacity-70"
                        >
                          {isCreatingUser ? 'Membuat Akun...' : 'Buat Akun'}
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
                      Daftar Akun
                    </h2>

                    <div className="space-y-3">
                      {users.length > 0 ? (
                        users.map((user) => (
                          <div
                            key={user.id}
                            className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                                {user.avatar || user.name.charAt(0)}
                              </div>

                              <div>
                                <p className="font-semibold text-gray-800 dark:text-white">
                                  {user.name}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {user.email}
                                </p>
                                <span className="inline-block mt-1 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[10px] font-semibold uppercase">
                                  {user.role === 'admin' ? 'Admin' : 'Kasir'}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={user.id === currentUser?.id}
                              className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                              title={
                                user.id === currentUser?.id
                                  ? 'Akun aktif tidak bisa dihapus'
                                  : 'Hapus akun'
                              }
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Belum ada data akun.
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}

              {currentUser?.role !== 'admin' && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-xl border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300 text-sm">
                  Hanya admin yang dapat membuat dan mengelola akun kasir/admin.
                </div>
              )}
            </div>
          )}

          {activeTab === 'notifikasi' && (
            <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-2">
                Preferensi Notifikasi
              </h2>

              {[
                {
                  key: 'stockAlert' as const,
                  label: 'Peringatan Stok Menipis',
                  desc: 'Notifikasi ketika stok produk di bawah ambang batas',
                },
                {
                  key: 'newTransaction' as const,
                  label: 'Transaksi Baru',
                  desc: 'Tampilkan notifikasi setiap ada transaksi berhasil',
                },

              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700"
                >
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white">
                      {item.label}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {item.desc}
                    </p>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer ml-4 flex-shrink-0">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifSettings[item.key]}
                      onChange={() =>
                        setNotifSettings((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }))
                      }
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              ))}

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleSaveNotif}
                  className="bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-md"
                >
                  Simpan Preferensi
                </button>
              </div>
            </div>
          )}

          {activeTab === 'keamanan' && (
            <div className="bg-white dark:bg-dark p-6 rounded-2xl border border-gray-100 dark:border-dark-light shadow-sm space-y-4">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 bg-primary/10 text-primary rounded-lg">
                  <Lock size={20} />
                </div>
                <h2 className="text-lg font-bold text-gray-800 dark:text-white">
                  Ubah Password
                </h2>
              </div>

              <form onSubmit={handleSavePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Password Saat Ini
                  </label>

                  <div className="relative">
                    <input
                      type={showPass.current ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value,
                        })
                      }
                      className={`${inputClass} pr-10`}
                      required
                      placeholder="Masukkan password lama"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                      onClick={() =>
                        setShowPass((p) => ({
                          ...p,
                          current: !p.current,
                        }))
                      }
                    >
                      {showPass.current ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Password Baru
                  </label>

                  <div className="relative">
                    <input
                      type={showPass.newPass ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      className={`${inputClass} pr-10`}
                      required
                      placeholder="Minimal 6 karakter"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                      onClick={() =>
                        setShowPass((p) => ({
                          ...p,
                          newPass: !p.newPass,
                        }))
                      }
                    >
                      {showPass.newPass ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {passwordForm.newPassword && (
                    <div className="mt-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className={`h-1 flex-1 rounded-full transition-all ${
                              passwordForm.newPassword.length >= i * 3
                                ? passwordForm.newPassword.length < 6
                                  ? 'bg-red-400'
                                  : passwordForm.newPassword.length < 10
                                    ? 'bg-yellow-400'
                                    : 'bg-green-500'
                                : 'bg-gray-200 dark:bg-slate-600'
                            }`}
                          />
                        ))}
                      </div>

                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {passwordForm.newPassword.length < 6
                          ? 'Terlalu pendek'
                          : passwordForm.newPassword.length < 10
                            ? 'Cukup kuat'
                            : 'Sangat kuat ✓'}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Konfirmasi Password Baru
                  </label>

                  <div className="relative">
                    <input
                      type={showPass.confirm ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      className={`${inputClass} pr-10 ${
                        passwordForm.confirmPassword &&
                        passwordForm.confirmPassword !== passwordForm.newPassword
                          ? 'border-red-400 focus:ring-red-400'
                          : ''
                      }`}
                      required
                      placeholder="Ulangi password baru"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                      onClick={() =>
                        setShowPass((p) => ({
                          ...p,
                          confirm: !p.confirm,
                        }))
                      }
                    >
                      {showPass.confirm ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {passwordForm.confirmPassword &&
                    passwordForm.confirmPassword !==
                      passwordForm.newPassword && (
                      <p className="text-xs text-red-500 mt-1">
                        Password tidak cocok
                      </p>
                    )}
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-md"
                  >
                    Perbarui Password
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};