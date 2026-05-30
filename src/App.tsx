import { useEffect, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Inventory } from './pages/Inventory';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

const API_URL = 'http://localhost:3001';

const ProtectedRoute = ({
  children,
  requireAdmin = false,
}: {
  children: ReactNode;
  requireAdmin?: boolean;
}) => {
  const { currentUser } = useStore();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && currentUser.role !== 'admin') {
    return <Navigate to="/pos" replace />;
  }

  return <>{children}</>;
};

function App() {
  const { isDarkMode, setProducts, setTransactions } = useStore();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [productsResponse, transactionsResponse] = await Promise.all([
          fetch(`${API_URL}/api/products`),
          fetch(`${API_URL}/api/transactions`),
        ]);

        if (!productsResponse.ok) {
          throw new Error('Gagal mengambil data produk');
        }

        if (!transactionsResponse.ok) {
          throw new Error('Gagal mengambil data transaksi');
        }

        const products = await productsResponse.json();
        const transactions = await transactionsResponse.json();

        setProducts(products);
        setTransactions(transactions);
      } catch (error) {
        console.error('Gagal mengambil data awal:', error);
      }
    };

    fetchInitialData();
  }, [setProducts, setTransactions]);

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="admin" element={<Dashboard />} />
            <Route path="pos" element={<POS />} />

            <Route
              path="inventory"
              element={
                <ProtectedRoute requireAdmin>
                  <Inventory />
                </ProtectedRoute>
              }
            />

            <Route
              path="laporan"
              element={
                <ProtectedRoute requireAdmin>
                  <Reports />
                </ProtectedRoute>
              }
            />

            <Route
              path="settings"
              element={
                <ProtectedRoute requireAdmin>
                  <Settings />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;