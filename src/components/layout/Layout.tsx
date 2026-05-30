import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  FileText,
  Package,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Bell,
  Search,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { ToastContainer } from '../ui/Toast';

const Sidebar = ({
  isOpen,
  toggleSidebar,
}: {
  isOpen: boolean;
  toggleSidebar: () => void;
}) => {
  const { currentUser, logout } = useStore();
  const isAdmin = currentUser?.role === 'admin';

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, show: true },
    { name: 'POS Kasir', path: '/pos', icon: ShoppingCart, show: true },
    { name: 'Laporan', path: '/laporan', icon: FileText, show: isAdmin },
    { name: 'Inventory', path: '/inventory', icon: Package, show: isAdmin },
    { name: 'Pengaturan', path: '/settings', icon: Settings, show: isAdmin },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-dark text-white flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 lg:static lg:h-screen`}
      >
        <div className="p-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary-light leading-tight">
              Ayam Penyet
              <br />
              <span className="text-white">Mas Joni</span>
            </h1>
          </div>

          <button
            className="lg:hidden text-gray-300 hover:text-white"
            onClick={toggleSidebar}
          >
            <X size={24} />
          </button>
        </div>

        <div className="px-6 mb-6">
          <div className="flex items-center space-x-3 bg-dark-light p-3 rounded-lg">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center font-bold text-lg">
              {currentUser?.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium">{currentUser?.name}</p>
              <p className="text-xs text-gray-400 capitalize">
                {currentUser?.role}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {menuItems
            .filter((item) => item.show)
            .map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive
                    ? 'bg-primary text-white font-medium shadow-md shadow-primary/20'
                    : 'text-gray-400 hover:bg-dark-light hover:text-white'
                  }`
                }
              >
                <item.icon size={20} />
                <span>{item.name}</span>
              </NavLink>
            ))}
        </nav>

        <div className="p-4 border-t border-dark-light/50">
          <button
            onClick={logout}
            className="flex items-center space-x-3 px-4 py-3 rounded-lg w-full text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
          >
            <LogOut size={20} />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </>
  );
};

const Topbar = ({ toggleSidebar }: { toggleSidebar: () => void }) => {
  const { isDarkMode, toggleDarkMode, currentUser, products } = useStore();
  const location = useLocation();

  const isPosPage = location.pathname === '/pos';

  const lowStockProducts = products.filter(
    (product) => product.stock > 0 && product.stock < 10
  );

  const lowStockCount = lowStockProducts.length;
  const hasLowStock = lowStockCount > 0;

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Dashboard';
      case '/dashboard':
        return 'Dashboard';
      case '/pos':
        return 'Point of Sale (POS)';
      case '/inventory':
        return 'Inventory & Produk';
      case '/laporan':
        return 'Laporan Penjualan';
      case '/settings':
        return 'Pengaturan';
      default:
        return 'Ayam Penyet Mas Joni';
    }
  };

  return (
    <header className="bg-white dark:bg-dark border-b border-gray-200 dark:border-dark-light h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 transition-colors">
      <div className="flex items-center">
        <button
          className="mr-4 lg:hidden text-gray-500 hover:text-primary dark:text-gray-400"
          onClick={toggleSidebar}
        >
          <Menu size={24} />
        </button>

        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
          {getPageTitle()}
        </h2>
      </div>

      <div className="flex items-center space-x-4">
        {isPosPage && (
          <div className="hidden md:flex relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Cari..."
              className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-dark-light border-none rounded-full text-sm focus:ring-2 focus:ring-primary dark:text-white outline-none w-64 transition-all"
            />
          </div>
        )}

        <button
          className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-dark-light transition-colors relative ${hasLowStock ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'
            }`}
          title={
            hasLowStock
              ? `${lowStockCount} produk stok menipis`
              : 'Tidak ada notifikasi stok'
          }
        >
          <Bell size={20} />

          {hasLowStock && (
            <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {lowStockCount}
            </span>
          )}
        </button>

        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-light transition-colors"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className="h-8 w-8 rounded-full bg-secondary text-white flex items-center justify-center font-bold">
          {currentUser?.name.charAt(0)}
        </div>
      </div>
    </header>
  );
};

export const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isDarkMode } = useStore();

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div
      className={`flex h-screen bg-gray-50 dark:bg-slate-900 transition-colors ${isDarkMode ? 'dark' : ''
        }`}
    >
      <ToastContainer />

      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar toggleSidebar={toggleSidebar} />

        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors">
          <Outlet />
        </main>
      </div>
    </div>
  );
};