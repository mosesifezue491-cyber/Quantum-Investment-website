const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const cors    = require('cors');
const fs      = require('fs');
const path    = require('path');

const app    = express();
const PORT   = 3000;
const SECRET = 'quantum-invest-secret-2026';
const DB     = path.join(__dirname, 'db.json');

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Simple JSON "Database" ───────────────────────────────────
function readDB() {
  if (!fs.existsSync(DB)) {
    fs.writeFileSync(DB, JSON.stringify({ users: [] }));
  }
  return JSON.parse(fs.readFileSync(DB));
}

function writeDB(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2));
}

// ─── Auth Middleware ──────────────────────────────────────────
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorised. Please log in.' });
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
}

// ─── REGISTER ─────────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
  const { name, email, phone, password } = req.body;

  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (!email && !phone) {
    return res.status(400).json({ error: 'Email or phone number is required.' });
  }
  if (!name) {
    return res.status(400).json({ error: 'Full name is required.' });
  }

  const db = readDB();

  if (email && db.users.find(u => u.email === email)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const hashed = await bcrypt.hash(password, 12);
  const newUser = {
    id:        Date.now(),
    name,
    email:     email || '',
    phone:     phone || '',
    password:  hashed,
    plan:      'none',
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDB(db);

  const token = jwt.sign({ id: newUser.id, email: newUser.email }, SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, userId: newUser.id, name: newUser.name });
});

// ─── LOGIN ────────────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db   = readDB();
  const user = db.users.find(u => u.email === email);

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: '7d' });
  res.json({ token, userId: user.id, name: user.name });
});

// ─── GET CURRENT USER ─────────────────────────────────────────
app.get('/api/me', authenticate, (req, res) => {
  const db   = readDB();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const { password, ...safeUser } = user;
  res.json(safeUser);
});

// ─── UPDATE PLAN ──────────────────────────────────────────────
app.put('/api/plan', authenticate, (req, res) => {
  const { plan } = req.body;
  const valid    = ['tracer', 'bunker', 'rider', 'none'];

  if (!valid.includes(plan)) {
    return res.status(400).json({ error: 'Invalid plan selected.' });
  }

  const db  = readDB();
  const idx = db.users.findIndex(u => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });

  db.users[idx].plan = plan;
  writeDB(db);

  res.json({ success: true, plan });
});

// ─── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('  ✅ Quantum Investment server is running!');
  console.log('  🌐 Open your browser at: http://localhost:' + PORT);
  console.log('');
});
