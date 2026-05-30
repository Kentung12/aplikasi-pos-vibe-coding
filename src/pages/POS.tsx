import { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { useUiStore } from '../store/useUiStore';
import { formatRupiah } from '../utils/format';
import { mockCategories } from '../data/mockData';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ShoppingCart,
  CreditCard,
  CheckCircle,
  X,
} from 'lucide-react';
import type { PaymentMethod } from '../types';

const API_URL = 'http://localhost:3001';

export const POS = () => {
  const {
    products,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    settings,
    currentUser,
    setProducts,
    setTransactions,
  } = useStore();

  const { showToast } = useUiStore();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Tunai');
  const [amountReceived, setAmountReceived] = useState<string>('');
  const [receiptData, setReceiptData] = useState<any>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchCategory =
        activeCategory === 'all' || product.categoryId === activeCategory;

      const matchSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      return matchCategory && matchSearch && product.isAvailable;
    });
  }, [products, activeCategory, searchQuery]);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const tax = subtotal * (settings.taxRate / 100);
  const total = subtotal + tax;

  const refreshProductsAndTransactions = async () => {
    const [productsResponse, transactionsResponse] = await Promise.all([
      fetch(`${API_URL}/api/products`),
      fetch(`${API_URL}/api/transactions`),
    ]);

    if (!productsResponse.ok) {
      throw new Error('Gagal mengambil ulang data produk');
    }

    if (!transactionsResponse.ok) {
      throw new Error('Gagal mengambil ulang data transaksi');
    }

    const latestProducts = await productsResponse.json();
    const latestTransactions = await transactionsResponse.json();

    setProducts(latestProducts);
    setTransactions(latestTransactions);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    setIsCheckoutModalOpen(true);
    setAmountReceived(total.toString());
  };

  const processPayment = async () => {
    if (cart.length === 0) return;

    const received = paymentMethod === 'Tunai' ? Number(amountReceived) : total;

    if (received < total) {
      showToast('error', 'Uang yang diterima kurang dari total pembayaran!');
      return;
    }

    try {
      setIsProcessingPayment(true);

      const transaction = {
        id: `TRX-${Date.now()}`,
        date: new Date().toISOString(),
        items: [...cart],
        subtotal,
        discount: 0,
        tax,
        total,
        paymentMethod,
        amountReceived: received,
        change: received >= total ? received - total : 0,
        cashierName: currentUser?.name || 'Kasir',
        status: 'Lunas',
      };

      const response = await fetch(`${API_URL}/api/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transaction),
      });

      const savedTransaction = await response.json();

      if (!response.ok) {
        throw new Error(savedTransaction.message || 'Gagal menyimpan transaksi');
      }

      await refreshProductsAndTransactions();

      clearCart();
      setReceiptData(savedTransaction);

      showToast('success', 'Transaksi berhasil diproses dan disimpan!');
    } catch (error) {
      console.error(error);

      showToast(
        'error',
        error instanceof Error
          ? error.message
          : 'Gagal memproses transaksi!',
      );
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const closeReceipt = () => {
    setReceiptData(null);
    setIsCheckoutModalOpen(false);
    setPaymentMethod('Tunai');
    setAmountReceived('');
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)]">
      <div className="flex-1 flex flex-col h-full bg-gray-50 dark:bg-slate-900 overflow-hidden">
        <div className="p-4 bg-white dark:bg-dark border-b border-gray-200 dark:border-dark-light">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="flex space-x-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
              <button
                onClick={() => setActiveCategory('all')}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                  activeCategory === 'all'
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                }`}
              >
                Semua
              </button>

              {mockCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                    activeCategory === cat.id
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Cari menu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-slate-800 border-none rounded-lg text-sm w-full sm:w-64 focus:ring-2 focus:ring-primary dark:text-white outline-none transition-all"
              />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => product.stock > 0 && addToCart(product)}
                className={`bg-white dark:bg-dark rounded-xl shadow-sm border border-gray-100 dark:border-dark-light overflow-hidden cursor-pointer transition-all hover:shadow-md hover:border-primary/50 relative group ${
                  product.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {product.isBestSeller && (
                  <div className="absolute top-2 left-2 bg-secondary text-white text-xs font-bold px-2 py-1 rounded shadow-sm z-10">
                    Best Seller
                  </div>
                )}

                {product.stock === 0 && (
                  <div className="absolute inset-0 bg-white/60 dark:bg-dark/60 flex items-center justify-center z-10">
                    <span className="bg-red-500 text-white px-3 py-1 rounded-full font-semibold text-sm">
                      Habis
                    </span>
                  </div>
                )}

                <div className="h-32 w-full bg-gray-200 dark:bg-slate-800 relative">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <ShoppingBag size={32} />
                    </div>
                  )}
                </div>

                <div className="p-3">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-white line-clamp-2 mb-1">
                    {product.name}
                  </h3>

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-primary font-bold text-sm">
                      {formatRupiah(product.price)}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Stok: {product.stock}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
              <ShoppingBag size={48} className="mb-4 opacity-50" />
              <p>Menu tidak ditemukan</p>
            </div>
          )}
        </div>
      </div>

      <div className="w-full lg:w-96 bg-white dark:bg-dark border-l border-gray-200 dark:border-dark-light flex flex-col h-full z-10 shadow-lg lg:shadow-none">
        <div className="p-4 border-b border-gray-200 dark:border-dark-light flex items-center justify-between bg-white dark:bg-dark z-10">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center">
            <ShoppingCart className="mr-2" size={20} />
            Pesanan ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </h2>

          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-sm text-red-500 hover:text-red-700 flex items-center"
            >
              <Trash2 size={16} className="mr-1" />
              Kosongkan
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
              <ShoppingCart size={48} className="mb-4 opacity-30" />
              <p>Keranjang masih kosong</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="flex flex-col bg-gray-50 dark:bg-slate-800 p-3 rounded-lg border border-gray-100 dark:border-slate-700"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-white pr-2">
                    {item.product.name}
                  </h4>
                  <span className="text-sm font-bold text-primary">
                    {formatRupiah(item.product.price * item.quantity)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {formatRupiah(item.product.price)} / {item.product.unit}
                  </span>

                  <div className="flex items-center space-x-2 bg-white dark:bg-dark rounded-lg border border-gray-200 dark:border-slate-600 p-1">
                    <button
                      onClick={() =>
                        item.quantity > 1
                          ? updateCartQuantity(
                              item.product.id,
                              item.quantity - 1,
                            )
                          : removeFromCart(item.product.id)
                      }
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300"
                    >
                      <Minus size={14} />
                    </button>

                    <span className="text-sm font-medium w-6 text-center dark:text-white">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        item.quantity < item.product.stock &&
                        updateCartQuantity(item.product.id, item.quantity + 1)
                      }
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-gray-50 dark:bg-slate-800 border-t border-gray-200 dark:border-dark-light">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Pajak ({settings.taxRate}%)</span>
              <span>{formatRupiah(tax)}</span>
            </div>

            <div className="flex justify-between text-lg font-bold text-gray-800 dark:text-white pt-2 border-t border-gray-200 dark:border-slate-700">
              <span>Total</span>
              <span className="text-primary">{formatRupiah(total)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className={`w-full py-3 rounded-xl font-bold text-white transition-all shadow-lg flex justify-center items-center ${
              cart.length > 0
                ? 'bg-primary hover:bg-primary-dark shadow-primary/30'
                : 'bg-gray-300 dark:bg-slate-700 cursor-not-allowed shadow-none'
            }`}
          >
            <CreditCard className="mr-2" size={20} />
            Checkout
          </button>
        </div>
      </div>

      {isCheckoutModalOpen && !receiptData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-gray-200 dark:border-dark-light flex justify-between items-center bg-gray-50 dark:bg-slate-800">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                Pembayaran
              </h3>

              <button
                onClick={() => setIsCheckoutModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto">
              <div className="mb-6 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Total Tagihan
                </p>
                <p className="text-3xl font-bold text-primary">
                  {formatRupiah(total)}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Metode Pembayaran
                </label>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      'Tunai',
                      'QRIS',
                      'Transfer Bank',
                      'Debit/Kredit',
                    ] as PaymentMethod[]
                  ).map((method) => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-3 border rounded-lg text-sm font-medium transition-colors ${
                        paymentMethod === method
                          ? 'border-primary bg-primary/10 text-primary dark:bg-primary/20'
                          : 'border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {paymentMethod === 'Tunai' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Uang Diterima
                  </label>

                  <input
                    type="number"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-slate-700 rounded-lg text-xl font-semibold bg-gray-50 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    placeholder="0"
                  />

                  {Number(amountReceived) > total && (
                    <div className="mt-2 text-sm flex justify-between bg-green-50 dark:bg-green-900/20 p-2 rounded text-green-700 dark:text-green-400">
                      <span>Kembalian:</span>
                      <span className="font-bold">
                        {formatRupiah(Number(amountReceived) - total)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-5 border-t border-gray-200 dark:border-dark-light bg-gray-50 dark:bg-slate-800">
              <button
                onClick={processPayment}
                disabled={isProcessingPayment}
                className="w-full py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold shadow-lg shadow-primary/30 transition-all disabled:opacity-70"
              >
                {isProcessingPayment ? 'Memproses...' : 'Bayar Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}

      {receiptData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-green-500 p-6 flex flex-col items-center justify-center text-white">
              <CheckCircle size={48} className="mb-2" />
              <h3 className="text-xl font-bold">Pembayaran Berhasil!</h3>
            </div>

            <div
              className="p-6 bg-white dark:bg-dark text-gray-800 dark:text-gray-200"
              id="receipt-content"
            >
              <div className="text-center border-b border-dashed border-gray-300 dark:border-gray-600 pb-4 mb-4">
                <h4 className="font-bold text-lg">{settings.name}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {settings.address}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  WA: {settings.whatsapp}
                </p>
              </div>

              <div className="text-xs space-y-1 mb-4 flex justify-between">
                <div>
                  <p>ID: {receiptData.id}</p>
                  <p>Kasir: {receiptData.cashierName}</p>
                </div>

                <div className="text-right">
                  <p>{new Date(receiptData.date).toLocaleDateString('id-ID')}</p>
                  <p>{new Date(receiptData.date).toLocaleTimeString('id-ID')}</p>
                </div>
              </div>

              <div className="border-b border-dashed border-gray-300 dark:border-gray-600 pb-4 mb-4 space-y-2 text-sm">
                {receiptData.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between">
                    <div className="flex-1">
                      <p>{item.product.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {item.quantity} x {formatRupiah(item.product.price)}
                      </p>
                    </div>

                    <span className="font-medium">
                      {formatRupiah(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-sm font-medium">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatRupiah(receiptData.subtotal)}</span>
                </div>

                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Pajak</span>
                  <span>{formatRupiah(receiptData.tax)}</span>
                </div>

                <div className="flex justify-between text-lg font-bold mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <span>Total</span>
                  <span>{formatRupiah(receiptData.total)}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-gray-300 dark:border-gray-600 mt-4 pt-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Pembayaran ({receiptData.paymentMethod})</span>
                  <span>{formatRupiah(receiptData.amountReceived)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Kembalian</span>
                  <span>{formatRupiah(receiptData.change)}</span>
                </div>
              </div>

              <p className="text-center text-xs mt-6 text-gray-500 dark:text-gray-400">
                Terima kasih atas kunjungan Anda!
              </p>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-slate-800 border-t border-gray-200 dark:border-dark-light flex gap-3">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white rounded-lg font-medium transition-colors"
              >
                Cetak
              </button>

              <button
                onClick={closeReceipt}
                className="flex-1 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg font-medium transition-colors"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};