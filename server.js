const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend', 'dist')));

// Database setup
const db = new Database('pos.db');
db.pragma('journal_mode = WAL');

// Initialize DB
(async () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      total REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER,
      product_id INTEGER,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (sale_id) REFERENCES sales (id),
      FOREIGN KEY (product_id) REFERENCES products (id)
    );
  `);

  // Default admin
  const userCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get();
  if (userCount.count === 0) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)")
      .run("admin", hashedPassword, "admin");
    console.log("✅ Default admin created: admin/admin123");
  }

  // Demo products
  const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get();
  if (productCount.count === 0) {
    const demoProducts = [
      { name: "Jollof Rice", price: 1500 },
      { name: "Fried Rice", price: 1800 },
      { name: "Chicken & Chips", price: 2500 },
      { name: "Beef Suya", price: 1200 },
      { name: "Fish Pepper Soup", price: 2000 },
      { name: "Moi Moi", price: 800 },
      { name: "Plantain", price: 500 },
      { name: "Coca Cola", price: 300 },
      { name: "Fanta", price: 300 },
      { name: "Water", price: 200 }
    ];
    const stmt = db.prepare("INSERT INTO products (name, price) VALUES (?, ?)");
    for (const product of demoProducts) {
      stmt.run(product.name, product.price);
    }
    console.log("✅ Demo products inserted");
  }
})();

// 🔐 Auth middleware
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// 🔑 Auth Routes
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

  const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

app.post('/api/auth/register', authenticateToken, requireAdmin, async (req, res) => {
  const { username, password, role = 'user' } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)")
      .run(username, hashedPassword, role);
    res.json({ id: result.lastInsertRowid, username, role, created_at: new Date().toISOString() });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'Username already exists' });
    }
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.get('/api/auth/users', authenticateToken, requireAdmin, (req, res) => {
  const users = db.prepare("SELECT id, username, role, created_at FROM users ORDER BY created_at DESC").all();
  res.json(users);
});

// 📦 Products
app.get('/api/products', authenticateToken, (req, res) => {
  const products = db.prepare("SELECT * FROM products ORDER BY name").all();
  res.json(products);
});

app.post('/api/products', authenticateToken, requireAdmin, (req, res) => {
  const { name, price } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Name and price required' });

  const result = db.prepare("INSERT INTO products (name, price) VALUES (?, ?)").run(name, price);
  res.json({ id: result.lastInsertRowid, name, price, created_at: new Date().toISOString() });
});

// 🛒 Checkout
app.post('/api/checkout', authenticateToken, (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'No items' });

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const insertSale = db.prepare("INSERT INTO sales (user_id, total) VALUES (?, ?)");
  const insertItem = db.prepare("INSERT INTO sale_items (sale_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");

  const transaction = db.transaction(() => {
    const sale = insertSale.run(req.user.id, total);
    for (const item of items) {
      insertItem.run(sale.lastInsertRowid, item.product_id, item.quantity, item.price);
    }
    return sale.lastInsertRowid;
  });

  const saleId = transaction();
  res.json({ saleId, total, created_at: new Date().toISOString() });
});

// 📊 Daily Report
app.get('/api/reports/today', authenticateToken, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const query = `
    SELECT s.id, s.total, s.created_at, u.username,
           json_group_array(json_object('product_name', p.name, 'quantity', si.quantity, 'price', si.price)) as items
    FROM sales s
    LEFT JOIN users u ON s.user_id = u.id
    LEFT JOIN sale_items si ON s.id = si.sale_id
    LEFT JOIN products p ON si.product_id = p.id
    WHERE date(s.created_at) = ?
    GROUP BY s.id
    ORDER BY s.created_at DESC
  `;
  const sales = db.prepare(query).all(today);
  const dailyTotal = sales.reduce((sum, s) => sum + s.total, 0);
  res.json({ sales: sales.map(s => ({ ...s, items: JSON.parse(s.items) })), dailyTotal, date: today });
});

// 🎨 Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'dist', 'index.html'));
});

// 🚀 Start server
app.listen(PORT, () => {
  console.log(`POS Backend running at http://localhost:${PORT}`);
  console.log('Default admin: admin / admin123');
});


// Handle graceful shutdown 
process.on('SIGINT', () => { 
  console.log('\nShutting down POS server...'); 
  db.close((err) => { 
    if (err) { 
      console.error('Error closing database:', err);
     } else {
       console.log('Database connection closed.');
    } 
    process.exit(0); }); });