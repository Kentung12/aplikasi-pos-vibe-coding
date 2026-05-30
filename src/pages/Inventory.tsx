import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { formatRupiah } from '../utils/format';
import { Plus, Edit, Trash2, Search, AlertCircle } from 'lucide-react';
import type { Product } from '../types';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { useUiStore } from '../store/useUiStore';

const API_URL = 'http://localhost:3001';

export const Inventory = () => {
  const { products } = useStore();
  const { showToast } = useUiStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    categoryId: 'c1',
    price: '',
    cost: '',
    stock: '',
    unit: 'Porsi',
    image: '',
  });

  const fetchProducts = async () => {
    try {
      setIsLoading(true);

      const response = await fetch(`${API_URL}/api/products`);

      if (!response.ok) {
        throw new Error('Gagal mengambil produk');
      }

      const data = await response.json();

      useStore.setState({
        products: data,
      });
    } catch (error) {
      console.error(error);
      showToast('error', 'Gagal mengambil data produk dari backend!');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenModal = (product?: Product) => {
    setImageFile(null);

    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        categoryId: product.categoryId,
        price: product.price.toString(),
        cost: product.cost.toString(),
        stock: product.stock.toString(),
        unit: product.unit,
        image: product.image || '',
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        categoryId: 'c1',
        price: '',
        cost: '',
        stock: '',
        unit: 'Porsi',
        image: '',
      });
    }

    setIsModalOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('error', 'File harus berupa gambar!');
      return;
    }

    const maxSize = 2 * 1024 * 1024;

    if (file.size > maxSize) {
      showToast('error', 'Ukuran gambar maksimal 2MB!');
      return;
    }

    setImageFile(file);

    setFormData((prev) => ({
      ...prev,
      image: URL.createObjectURL(file),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = new FormData();

      payload.append('name', formData.name);
      payload.append('description', editingProduct?.description || '');
      payload.append('categoryId', formData.categoryId);
      payload.append('price', formData.price);
      payload.append('cost', formData.cost);
      payload.append('stock', formData.stock);
      payload.append('unit', formData.unit);
      payload.append(
        'isBestSeller',
        String(editingProduct?.isBestSeller || false)
      );

      if (imageFile) {
        payload.append('image', imageFile);
      }

      const url = editingProduct
        ? `${API_URL}/api/products/${editingProduct.id}`
        : `${API_URL}/api/products`;

      const method = editingProduct ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        body: payload,
      });

      if (!response.ok) {
        throw new Error('Gagal menyimpan produk');
      }

      await fetchProducts();

      showToast(
        'success',
        editingProduct
          ? 'Produk berhasil diperbarui!'
          : 'Produk baru berhasil ditambahkan!'
      );

      setIsModalOpen(false);
      setImageFile(null);
    } catch (error) {
      console.error(error);
      showToast('error', 'Gagal menyimpan produk ke backend!');
    }
  };

  const handleDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;

    try {
      const response = await fetch(`${API_URL}/api/products/${deleteConfirmId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Gagal menghapus produk');
      }

      await fetchProducts();

      showToast('success', 'Produk berhasil dihapus!');
      setDeleteConfirmId(null);
    } catch (error) {
      console.error(error);
      showToast('error', 'Gagal menghapus produk dari backend!');
    }
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Inventory & Produk
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Kelola stok dan daftar menu restoran Anda.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-medium flex items-center transition-colors shadow-sm"
        >
          <Plus size={20} className="mr-2" />
          Tambah Produk
        </button>
      </div>

      <div className="bg-white dark:bg-dark rounded-2xl shadow-sm border border-gray-100 dark:border-dark-light overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-dark-light flex justify-between items-center bg-gray-50 dark:bg-slate-800">
          <div className="relative w-full max-w-sm">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />

            <input
              type="text"
              placeholder="Cari nama produk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white dark:bg-dark border border-gray-300 dark:border-slate-600 rounded-lg text-sm w-full focus:ring-2 focus:ring-primary focus:border-primary dark:text-white outline-none transition-all"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            Memuat data produk...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-sm border-b border-gray-200 dark:border-dark-light">
                  <th className="p-4 font-semibold">Produk</th>
                  <th className="p-4 font-semibold">Kategori</th>
                  <th className="p-4 font-semibold">Harga Jual</th>
                  <th className="p-4 font-semibold">Stok</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-center">Aksi</th>
                </tr>
              </thead>

              <tbody className="text-sm divide-y divide-gray-100 dark:divide-dark-light">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="p-4 flex items-center space-x-3">
                      <div className="w-10 h-10 rounded bg-gray-200 dark:bg-slate-700 overflow-hidden flex-shrink-0">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            P
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-500">ID: {product.id}</p>
                      </div>
                    </td>

                    <td className="p-4 text-gray-600 dark:text-gray-400">
                      {product.categoryId === 'c1'
                        ? 'Makanan'
                        : product.categoryId === 'c2'
                          ? 'Minuman'
                          : 'Tambahan'}
                    </td>

                    <td className="p-4 text-gray-800 dark:text-gray-200 font-medium">
                      {formatRupiah(product.price)}
                      <span className="text-xs text-gray-400 block">
                        Modal: {formatRupiah(product.cost)}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`font-bold ${
                            product.stock < 10
                              ? 'text-red-500'
                              : 'text-gray-800 dark:text-gray-200'
                          }`}
                        >
                          {product.stock}
                        </span>
                        <span className="text-gray-500 dark:text-gray-400 text-xs">
                          {product.unit}
                        </span>
                      </div>
                    </td>

                    <td className="p-4">
                      {product.stock > 10 ? (
                        <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-semibold">
                          Tersedia
                        </span>
                      ) : product.stock > 0 ? (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full text-xs font-semibold flex items-center w-max">
                          <AlertCircle size={12} className="mr-1" />
                          Menipis
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full text-xs font-semibold">
                          Habis
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => handleOpenModal(product)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 rounded transition-colors"
                          title="Hapus"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      Tidak ada produk yang ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-dark w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">
            <div className="p-5 border-b border-gray-200 dark:border-dark-light bg-gray-50 dark:bg-slate-800">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h3>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nama Produk *
                </label>

                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kategori
                  </label>

                  <select
                    value={formData.categoryId}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        categoryId: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none"
                  >
                    <option value="c1">Makanan</option>
                    <option value="c2">Minuman</option>
                    <option value="c3">Tambahan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Satuan
                  </label>

                  <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) =>
                      setFormData({ ...formData, unit: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Harga Jual (Rp) *
                  </label>

                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Harga Modal (Rp) *
                  </label>

                  <input
                    type="number"
                    required
                    value={formData.cost}
                    onChange={(e) =>
                      setFormData({ ...formData, cost: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Stok Awal *
                  </label>

                  <input
                    type="number"
                    required
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Gambar Produk
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 dark:text-white outline-none text-sm"
                  />
                </div>
              </div>

              {formData.image && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Preview Gambar
                  </label>

                  <div className="flex items-center gap-3">
                    <img
                      src={formData.image}
                      alt="Preview produk"
                      className="w-20 h-20 object-cover rounded-lg border border-gray-300 dark:border-slate-600"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setFormData({
                          ...formData,
                          image: '',
                        });
                      }}
                      className="px-3 py-2 text-sm border border-red-300 text-red-600 dark:text-red-400 dark:border-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      Hapus Gambar
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setImageFile(null);
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors shadow-sm"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <ConfirmModal
          title="Hapus Produk"
          message="Apakah Anda yakin ingin menghapus produk ini? Produk yang dihapus tidak dapat dikembalikan."
          confirmText="Hapus"
          cancelText="Batal"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteConfirmId(null)}
        />
      )}
    </div>
  );
};