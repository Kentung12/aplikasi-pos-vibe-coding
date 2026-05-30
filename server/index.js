import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { nanoid } from 'nanoid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

const uploadsDir = path.join(__dirname, 'uploads');
const dataDir = path.join(__dirname, 'data');
const dbFile = path.join(dataDir, 'db.json');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const defaultData = {
  products: [],
  transactions: [],
  users: [
    {
      id: 'u1',
      name: 'Budi Admin',
      email: 'admin@masjoni.com',
      password: 'admin123',
      role: 'admin',
      avatar: 'B',
    },
    {
      id: 'u2',
      name: 'Kasir Mas Joni',
      email: 'kasir@masjoni.com',
      password: 'kasir123',
      role: 'cashier',
      avatar: 'K',
    },
  ],
  categories: [
    { id: 'c1', name: 'Makanan' },
    { id: 'c2', name: 'Minuman' },
    { id: 'c3', name: 'Tambahan' },
  ],
};

if (!fs.existsSync(dbFile)) {
  fs.writeFileSync(dbFile, JSON.stringify(defaultData, null, 2));
}

const adapter = new JSONFile(dbFile);
const db = new Low(adapter, defaultData);

await db.read();

db.data ||= defaultData;
db.data.products ||= [];
db.data.transactions ||= [];
db.data.users ||= defaultData.users;
db.data.categories ||= defaultData.categories;

await db.write();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${nanoid(8)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('File harus berupa gambar'));
      return;
    }

    cb(null, true);
  },
});

app.get('/', (req, res) => {
  res.json({
    message: 'Ayam Penyet POS Backend aktif',
  });
});

app.post('/api/login', async (req, res) => {
  await db.read();

  db.data.users ||= [];

  const { email, password } = req.body;

  const user = db.data.users.find(
    (item) => item.email === email && item.password === password
  );

  if (!user) {
    res.status(401).json({
      message: 'Email atau password salah',
    });
    return;
  }

  const { password: _password, ...safeUser } = user;

  res.json({
    message: 'Login berhasil',
    user: safeUser,
  });
});

app.get('/api/products', async (req, res) => {
  await db.read();

  res.json(db.data.products || []);
});

app.post('/api/products', upload.single('image'), async (req, res) => {
  await db.read();

  db.data.products ||= [];

  const product = {
    id: `p${Date.now()}`,
    name: req.body.name,
    description: req.body.description || '',
    categoryId: req.body.categoryId,
    price: Number(req.body.price),
    cost: Number(req.body.cost),
    stock: Number(req.body.stock),
    unit: req.body.unit,
    image: req.file ? `http://localhost:${PORT}/uploads/${req.file.filename}` : '',
    isAvailable: Number(req.body.stock) > 0,
    isBestSeller: req.body.isBestSeller === 'true',
    updatedAt: new Date().toISOString(),
  };

  db.data.products.push(product);

  await db.write();

  res.status(201).json(product);
});

app.put('/api/products/:id', upload.single('image'), async (req, res) => {
  await db.read();

  db.data.products ||= [];

  const productIndex = db.data.products.findIndex(
    (product) => product.id === req.params.id
  );

  if (productIndex === -1) {
    res.status(404).json({
      message: 'Produk tidak ditemukan',
    });
    return;
  }

  const oldProduct = db.data.products[productIndex];

  const updatedProduct = {
    ...oldProduct,
    name: req.body.name,
    description: req.body.description || oldProduct.description || '',
    categoryId: req.body.categoryId,
    price: Number(req.body.price),
    cost: Number(req.body.cost),
    stock: Number(req.body.stock),
    unit: req.body.unit,
    image: req.file
      ? `http://localhost:${PORT}/uploads/${req.file.filename}`
      : oldProduct.image,
    isAvailable: Number(req.body.stock) > 0,
    isBestSeller: req.body.isBestSeller === 'true',
    updatedAt: new Date().toISOString(),
  };

  db.data.products[productIndex] = updatedProduct;

  await db.write();

  res.json(updatedProduct);
});

app.delete('/api/products/:id', async (req, res) => {
  await db.read();

  db.data.products ||= [];

  const product = db.data.products.find(
    (item) => item.id === req.params.id
  );

  if (!product) {
    res.status(404).json({
      message: 'Produk tidak ditemukan',
    });
    return;
  }

  db.data.products = db.data.products.filter(
    (item) => item.id !== req.params.id
  );

  await db.write();

  res.json({
    message: 'Produk berhasil dihapus',
  });
});

app.get('/api/categories', async (req, res) => {
  await db.read();

  res.json(db.data.categories || []);
});

app.get('/api/users', async (req, res) => {
  await db.read();

  db.data.users ||= [];

  const users = db.data.users.map((user) => {
    const { password: _password, ...safeUser } = user;
    return safeUser;
  });

  res.json(users);
});

app.post('/api/users', async (req, res) => {
  await db.read();

  db.data.users ||= [];

  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    res.status(400).json({
      message: 'Nama, email, password, dan role wajib diisi',
    });
    return;
  }

  if (!['admin', 'cashier'].includes(role)) {
    res.status(400).json({
      message: 'Role harus admin atau cashier',
    });
    return;
  }

  const existingUser = db.data.users.find((user) => user.email === email);

  if (existingUser) {
    res.status(409).json({
      message: 'Email sudah digunakan',
    });
    return;
  }

  const newUser = {
    id: `u${Date.now()}`,
    name,
    email,
    password,
    role,
    avatar: name.charAt(0).toUpperCase(),
  };

  db.data.users.push(newUser);

  await db.write();

  const { password: _password, ...safeUser } = newUser;

  res.status(201).json(safeUser);
});

app.delete('/api/users/:id', async (req, res) => {
  await db.read();

  db.data.users ||= [];

  const user = db.data.users.find((item) => item.id === req.params.id);

  if (!user) {
    res.status(404).json({
      message: 'User tidak ditemukan',
    });
    return;
  }

  db.data.users = db.data.users.filter((item) => item.id !== req.params.id);

  await db.write();

  res.json({
    message: 'User berhasil dihapus',
  });
});

app.get('/api/transactions', async (req, res) => {
  await db.read();

  db.data.transactions ||= [];

  res.json(db.data.transactions);
});

app.post('/api/transactions', async (req, res) => {
  await db.read();

  db.data.transactions ||= [];
  db.data.products ||= [];

  const transaction = {
    id: req.body.id || `TRX-${Date.now()}`,
    date: req.body.date || new Date().toISOString(),
    items: req.body.items || [],
    subtotal: Number(req.body.subtotal || 0),
    discount: Number(req.body.discount || 0),
    tax: Number(req.body.tax || 0),
    total: Number(req.body.total || 0),
    paymentMethod: req.body.paymentMethod,
    amountReceived: Number(req.body.amountReceived || 0),
    change: Number(req.body.change || 0),
    cashierName: req.body.cashierName || '',
    status: req.body.status || 'Lunas',
  };

  transaction.items.forEach((item) => {
    const productIndex = db.data.products.findIndex(
      (product) => product.id === item.product.id
    );

    if (productIndex !== -1) {
      const newStock =
        Number(db.data.products[productIndex].stock || 0) - Number(item.quantity || 0);

      db.data.products[productIndex].stock = Math.max(newStock, 0);
      db.data.products[productIndex].isAvailable =
        db.data.products[productIndex].stock > 0;
      db.data.products[productIndex].updatedAt = new Date().toISOString();
    }
  });

  db.data.transactions.unshift(transaction);

  await db.write();

  res.status(201).json(transaction);
});

app.delete('/api/transactions/:id', async (req, res) => {
  await db.read();

  db.data.transactions ||= [];

  const transaction = db.data.transactions.find(
    (item) => item.id === req.params.id
  );

  if (!transaction) {
    res.status(404).json({
      message: 'Transaksi tidak ditemukan',
    });
    return;
  }

  db.data.transactions = db.data.transactions.filter(
    (item) => item.id !== req.params.id
  );

  await db.write();

  res.json({
    message: 'Transaksi berhasil dihapus',
  });
});

app.use((err, req, res, next) => {
  res.status(400).json({
    message: err.message || 'Terjadi kesalahan server',
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});