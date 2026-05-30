import { useState } from 'react';
import { useStore } from '../store/useStore';
import { formatRupiah, formatDate } from '../utils/format';
import { Download, Search, Eye } from 'lucide-react';
import type { Transaction } from '../types';
export const Reports = () => {
  const { transactions } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterMethod, setFilterMethod] = useState('');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredTransactions = transactions.filter(t => {
    const matchSearch = t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.cashierName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchDate = filterDate ? t.date.startsWith(filterDate) : true;
    const matchMethod = filterMethod ? t.paymentMethod === filterMethod : true;
    return matchSearch && matchDate && matchMethod;
  });

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      alert('Tidak ada data transaksi untuk diekspor.');
      return;
    }

    const headers = [
      'ID Transaksi',
      'Tanggal',
      'Kasir',
      'Metode Pembayaran',
      'Total Item',
      'Subtotal (Rp)',
      'Pajak (Rp)',
      'Total (Rp)',
      'Status',
      'Item Pesanan',
    ];

    const rows = filteredTransactions.map((tx) => {
      const itemsSummary = tx.items
        .map((item) => `${item.product.name} x${item.quantity}`)
        .join(' | ');
      return [
        tx.id,
        new Date(tx.date).toLocaleString('id-ID'),
        tx.cashierName,
        tx.paymentMethod,
        tx.items.reduce((sum, item) => sum + item.quantity, 0),
        tx.subtotal,
        tx.tax,
        tx.total,
        tx.status,
        `"${itemsSummary}"`,
      ].join(',');
    });

    // BOM agar Excel bisa baca UTF-8 dengan benar
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `laporan-penjualan-${dateStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const currentItems = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-4 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Laporan Penjualan</h1>
          <p className="text-gray-500 dark:text-gray-400">Riwayat transaksi dan pendapatan restoran.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg font-medium flex items-center hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors shadow-sm"
        >
          <Download size={20} className="mr-2" /> Export CSV
        </button>
      </div>

      <div className="bg-white dark:bg-dark rounded-2xl shadow-sm border border-gray-100 dark:border-dark-light overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-dark-light flex flex-col sm:flex-row gap-4 bg-gray-50 dark:bg-slate-800">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari ID transaksi atau nama kasir..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white dark:bg-dark border border-gray-300 dark:border-slate-600 rounded-lg text-sm w-full focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none transition-all"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <input 
                type="date" 
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
                className="px-4 py-2 bg-white dark:bg-dark border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none"
              />
            </div>
            <select 
              value={filterMethod}
              onChange={e => setFilterMethod(e.target.value)}
              className="px-4 py-2 bg-white dark:bg-dark border border-gray-300 dark:border-slate-600 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none"
            >
              <option value="">Semua Metode</option>
              <option value="Tunai">Tunai</option>
              <option value="QRIS">QRIS</option>
              <option value="Transfer Bank">Transfer Bank</option>
              <option value="Debit/Kredit">Debit/Kredit</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-sm border-b border-gray-200 dark:border-dark-light">
                <th className="p-4 font-semibold">ID Transaksi</th>
                <th className="p-4 font-semibold">Tanggal & Waktu</th>
                <th className="p-4 font-semibold">Metode</th>
                <th className="p-4 font-semibold">Total Item</th>
                <th className="p-4 font-semibold">Kasir</th>
                <th className="p-4 font-semibold">Total Nilai</th>
                <th className="p-4 font-semibold text-center">Detail</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-gray-100 dark:divide-dark-light">
              {currentItems.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="p-4 font-medium text-gray-800 dark:text-gray-200">{tx.id}</td>
                  <td className="p-4 text-gray-600 dark:text-gray-400">{formatDate(tx.date)}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded text-xs font-medium border border-gray-200 dark:border-slate-600">
                      {tx.paymentMethod}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600 dark:text-gray-400">
                    {tx.items.reduce((sum, item) => sum + item.quantity, 0)} item
                  </td>
                  <td className="p-4 text-gray-600 dark:text-gray-400">{tx.cashierName}</td>
                  <td className="p-4 font-bold text-gray-800 dark:text-gray-200">{formatRupiah(tx.total)}</td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => setSelectedTx(tx)}
                      className="p-1.5 text-primary hover:bg-primary/10 rounded transition-colors"
                      title="Lihat Detail"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {currentItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada transaksi ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-200 dark:border-dark-light flex justify-between items-center bg-gray-50 dark:bg-slate-800">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Menampilkan {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredTransactions.length)} dari {filteredTransactions.length} transaksi
            </span>
            <div className="flex space-x-1">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded border border-gray-300 dark:border-slate-600 disabled:opacity-50 dark:text-gray-300"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`px-3 py-1 rounded border ${
                    currentPage === p 
                      ? 'bg-primary text-white border-primary' 
                      : 'border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded border border-gray-300 dark:border-slate-600 disabled:opacity-50 dark:text-gray-300"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-5 border-b border-gray-200 dark:border-dark-light bg-gray-50 dark:bg-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">Detail Transaksi</h3>
              <button onClick={() => setSelectedTx(null)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400">
                &times;
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">ID Transaksi</p>
                  <p className="font-medium dark:text-white">{selectedTx.id}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Tanggal</p>
                  <p className="font-medium dark:text-white">{formatDate(selectedTx.date)}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Metode Pembayaran</p>
                  <p className="font-medium dark:text-white">{selectedTx.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Kasir</p>
                  <p className="font-medium dark:text-white">{selectedTx.cashierName}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                <h4 className="font-semibold text-gray-800 dark:text-white mb-2">Item Pesanan</h4>
                <div className="space-y-2 text-sm">
                  {selectedTx.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start">
                      <div>
                        <p className="dark:text-white">{item.product.name}</p>
                        <p className="text-xs text-gray-500">{item.quantity} x {formatRupiah(item.product.price)}</p>
                      </div>
                      <span className="font-medium dark:text-white">{formatRupiah(item.product.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-slate-700 pt-4 space-y-2 text-sm font-medium">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span>{formatRupiah(selectedTx.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Pajak</span>
                  <span>{formatRupiah(selectedTx.tax)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-800 dark:text-white">
                  <span>Total Bayar</span>
                  <span className="text-primary">{formatRupiah(selectedTx.total)}</span>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-gray-200 dark:border-dark-light flex justify-end">
              <button 
                onClick={() => setSelectedTx(null)}
                className="px-4 py-2 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
