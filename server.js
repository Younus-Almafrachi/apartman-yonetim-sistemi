const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { db, initDb } = require('./db');

initDb();

const app = express();
const PORT = process.env.PORT || 3050;

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${Date.now()}_${base}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'apartman-yonetim-gizli-anahtar-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use(express.static(path.join(__dirname, 'public')));

function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ errorKey: 'err_unauthorized' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ errorKey: 'err_unauthorized' });
  }
  if (req.session.user.role !== 'admin') {
    return res.status(403).json({ errorKey: 'err_forbidden' });
  }
  next();
}

app.use('/uploads', requireAuth, express.static(uploadsDir));

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function mapPaymentCategory(paymentType) {
  if (paymentType === 'dues') return 'dues';
  if (paymentType === 'extra') return 'extra_payment';
  return 'other_income';
}

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username.trim());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ errorKey: 'err_invalid_credentials' });
  }

  const sessionUser = {
    id: user.id,
    username: user.username,
    full_name: user.full_name,
    role: user.role,
    apartment_id: user.apartment_id,
    resident_id: user.resident_id,
    language: user.language || 'tr'
  };

  req.session.user = sessionUser;
  const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  res.json({ user: sessionUser, settings });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, username, full_name, role, apartment_id, resident_id, language FROM users WHERE id = ?').get(req.session.user.id);
  if (!user) {
    return res.status(401).json({ errorKey: 'err_unauthorized' });
  }
  req.session.user = user;
  const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  res.json({ user, settings });
});

app.put('/api/auth/language', requireAuth, (req, res) => {
  const { language } = req.body;
  if (language !== 'tr' && language !== 'en') {
    return res.status(400).json({ errorKey: 'err_invalid_data' });
  }
  db.prepare('UPDATE users SET language = ? WHERE id = ?').run(language, req.session.user.id);
  req.session.user.language = language;
  res.json({ ok: true, language });
});

app.put('/api/auth/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 4) {
    return res.status(400).json({ errorKey: 'err_password_invalid' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.user.id);
  if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
    return res.status(400).json({ errorKey: 'err_wrong_current_password' });
  }

  const newHash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
  res.json({ messageKey: 'msg_password_updated' });
});

app.get('/api/dashboard', requireAuth, (req, res) => {
  const user = req.session.user;
  const today = todayStr();
  const curMonth = currentMonthStr();

  if (user.role === 'admin') {
    const totalApartments = db.prepare('SELECT COUNT(*) AS cnt FROM apartments').get().cnt;
    const occupiedApartments = db.prepare("SELECT COUNT(*) AS cnt FROM apartments WHERE status = 'occupied'").get().cnt;
    const emptyApartments = db.prepare("SELECT COUNT(*) AS cnt FROM apartments WHERE status = 'empty'").get().cnt;

    const monthDuesCollected = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total
      FROM dues
      WHERE month = ? AND status = 'paid'
    `).get(curMonth).total;

    const pendingDuesTotal = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total
      FROM dues
      WHERE status = 'unpaid'
    `).get().total;

    const totalIncome = db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM income_expenses WHERE type = 'income'").get().total;
    const totalExpenses = db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM income_expenses WHERE type = 'expense'").get().total;
    const cashBalance = totalIncome - totalExpenses;

    const monthlyChart = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const inc = db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM income_expenses WHERE type = 'income' AND substr(transaction_date, 1, 7) = ?").get(ym).total;
      const exp = db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM income_expenses WHERE type = 'expense' AND substr(transaction_date, 1, 7) = ?").get(ym).total;
      monthlyChart.push({ month: ym, income: inc, expense: exp });
    }

    const recentPayments = db.prepare(`
      SELECT p.*, a.apartment_no
      FROM payments p
      JOIN apartments a ON a.id = p.apartment_id
      ORDER BY p.payment_date DESC, p.id DESC
      LIMIT 5
    `).all();

    const recentBills = db.prepare(`
      SELECT * FROM bills
      ORDER BY bill_date DESC, id DESC
      LIMIT 5
    `).all();

    const pendingPayments = db.prepare(`
      SELECT d.*, a.apartment_no, a.owner_name, a.tenant_name
      FROM dues d
      JOIN apartments a ON a.id = d.apartment_id
      WHERE d.status = 'unpaid'
      ORDER BY d.due_date ASC
      LIMIT 6
    `).all().map(item => ({
      ...item,
      is_overdue: item.due_date < today
    }));

    return res.json({
      role: 'admin',
      stats: {
        totalApartments,
        occupiedApartments,
        emptyApartments,
        monthDuesCollected,
        pendingDuesTotal,
        totalExpenses,
        totalIncome,
        cashBalance
      },
      monthlyChart,
      recentPayments,
      recentBills,
      pendingPayments
    });
  }

  const apartment = user.apartment_id
    ? db.prepare('SELECT * FROM apartments WHERE id = ?').get(user.apartment_id)
    : null;

  const myDues = user.apartment_id
    ? db.prepare('SELECT * FROM dues WHERE apartment_id = ? ORDER BY month DESC').all(user.apartment_id).map(d => ({
        ...d,
        is_overdue: d.status === 'unpaid' && d.due_date < today
      }))
    : [];

  const unpaidDuesTotal = myDues.filter(d => d.status === 'unpaid').reduce((s, d) => s + d.amount, 0);
  const overdueCount = myDues.filter(d => d.is_overdue).length;

  const myPayments = user.apartment_id
    ? db.prepare(`
        SELECT p.*, a.apartment_no
        FROM payments p
        JOIN apartments a ON a.id = p.apartment_id
        WHERE p.apartment_id = ?
        ORDER BY p.payment_date DESC, p.id DESC
        LIMIT 5
      `).all(user.apartment_id)
    : [];

  const recentAnnouncements = db.prepare('SELECT * FROM announcements ORDER BY announcement_date DESC, id DESC LIMIT 3').all();
  const myComplaints = user.apartment_id
    ? db.prepare('SELECT * FROM complaints WHERE apartment_id = ? ORDER BY created_at DESC, id DESC LIMIT 5').all(user.apartment_id)
    : [];

  res.json({
    role: 'resident',
    apartment,
    unpaidDuesTotal,
    overdueCount,
    myDues: myDues.slice(0, 6),
    myPayments,
    recentAnnouncements,
    myComplaints
  });
});

app.get('/api/notifications', requireAuth, (req, res) => {
  const user = req.session.user;
  const today = todayStr();
  const list = [];

  if (user.role === 'admin') {
    const overdueDues = db.prepare("SELECT COUNT(*) AS cnt FROM dues WHERE status = 'unpaid' AND due_date < ?").get(today).cnt;
    if (overdueDues > 0) {
      list.push({ type: 'warning', key: 'notif_overdue_dues', count: overdueDues, page: 'dues' });
    }
    const unpaidBills = db.prepare("SELECT COUNT(*) AS cnt FROM bills WHERE status = 'unpaid'").get().cnt;
    if (unpaidBills > 0) {
      list.push({ type: 'danger', key: 'notif_unpaid_bills', count: unpaidBills, page: 'bills' });
    }
    const pendingComplaints = db.prepare("SELECT COUNT(*) AS cnt FROM complaints WHERE status = 'pending'").get().cnt;
    if (pendingComplaints > 0) {
      list.push({ type: 'info', key: 'notif_pending_complaints', count: pendingComplaints, page: 'complaints' });
    }
    const openMaint = db.prepare("SELECT COUNT(*) AS cnt FROM maintenance_tasks WHERE status != 'completed'").get().cnt;
    if (openMaint > 0) {
      list.push({ type: 'warning', key: 'notif_open_maintenance', count: openMaint, page: 'maintenance' });
    }
  } else {
    if (user.apartment_id) {
      const myUnpaid = db.prepare("SELECT COUNT(*) AS cnt FROM dues WHERE apartment_id = ? AND status = 'unpaid'").get(user.apartment_id).cnt;
      if (myUnpaid > 0) {
        list.push({ type: 'warning', key: 'notif_my_unpaid_dues', count: myUnpaid, page: 'dues' });
      }
      const myReplied = db.prepare("SELECT COUNT(*) AS cnt FROM complaints WHERE apartment_id = ? AND status != 'pending'").get(user.apartment_id).cnt;
      if (myReplied > 0) {
        list.push({ type: 'info', key: 'notif_my_complaints_updated', count: myReplied, page: 'complaints' });
      }
      const openVotes = db.prepare(`
        SELECT COUNT(*) AS cnt FROM meetings m
        WHERE m.status = 'voting_open'
        AND NOT EXISTS (SELECT 1 FROM meeting_votes v WHERE v.meeting_id = m.id AND v.apartment_id = ?)
      `).get(user.apartment_id).cnt;
      if (openVotes > 0) {
        list.push({ type: 'info', key: 'notif_open_votes', count: openVotes, page: 'meetings' });
      }
    }
    const annCount = db.prepare('SELECT COUNT(*) AS cnt FROM announcements').get().cnt;
    if (annCount > 0) {
      list.push({ type: 'info', key: 'notif_announcements_count', count: annCount, page: 'announcements' });
    }
  }

  res.json(list);
});

app.get('/api/apartments', requireAdmin, (req, res) => {
  const rows = db.prepare('SELECT * FROM apartments ORDER BY apartment_no ASC').all();
  res.json(rows);
});

app.get('/api/apartments/:id/payments', requireAuth, (req, res) => {
  const aptId = Number(req.params.id);
  if (req.session.user.role !== 'admin' && req.session.user.apartment_id !== aptId) {
    return res.status(403).json({ errorKey: 'err_forbidden' });
  }
  const rows = db.prepare(`
    SELECT p.*, a.apartment_no
    FROM payments p
    JOIN apartments a ON a.id = p.apartment_id
    WHERE p.apartment_id = ?
    ORDER BY p.payment_date DESC, p.id DESC
  `).all(aptId);
  res.json(rows);
});

app.post('/api/apartments', requireAdmin, (req, res) => {
  const { apartment_no, floor, owner_name, tenant_name, phone, resident_count, status, monthly_fee } = req.body;
  if (!apartment_no || floor === undefined || !owner_name || !status || !monthly_fee) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const existing = db.prepare('SELECT id FROM apartments WHERE apartment_no = ?').get(Number(apartment_no));
  if (existing) {
    return res.status(400).json({ errorKey: 'err_apartment_exists' });
  }

  const info = db.prepare(`
    INSERT INTO apartments (apartment_no, floor, owner_name, tenant_name, phone, resident_count, status, monthly_fee)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    Number(apartment_no),
    Number(floor),
    owner_name.trim(),
    (tenant_name || '').trim(),
    (phone || '').trim(),
    Number(resident_count || 0),
    status === 'empty' ? 'empty' : 'occupied',
    Number(monthly_fee)
  );

  res.json({ id: Number(info.lastInsertRowid), messageKey: 'msg_apartment_added' });
});

app.put('/api/apartments/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { apartment_no, floor, owner_name, tenant_name, phone, resident_count, status, monthly_fee } = req.body;
  if (!apartment_no || floor === undefined || !owner_name || !status || !monthly_fee) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const existing = db.prepare('SELECT id FROM apartments WHERE apartment_no = ? AND id != ?').get(Number(apartment_no), id);
  if (existing) {
    return res.status(400).json({ errorKey: 'err_apartment_exists' });
  }

  db.prepare(`
    UPDATE apartments
    SET apartment_no = ?, floor = ?, owner_name = ?, tenant_name = ?, phone = ?, resident_count = ?, status = ?, monthly_fee = ?
    WHERE id = ?
  `).run(
    Number(apartment_no),
    Number(floor),
    owner_name.trim(),
    (tenant_name || '').trim(),
    (phone || '').trim(),
    Number(resident_count || 0),
    status === 'empty' ? 'empty' : 'occupied',
    Number(monthly_fee),
    id
  );

  res.json({ messageKey: 'msg_apartment_updated' });
});

app.delete('/api/apartments/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM apartments WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_apartment_deleted' });
});

app.get('/api/residents', requireAdmin, (req, res) => {
  const rows = db.prepare(`
    SELECT r.*, a.apartment_no, u.id AS user_id, u.username
    FROM residents r
    JOIN apartments a ON a.id = r.apartment_id
    LEFT JOIN users u ON u.resident_id = r.id
    ORDER BY a.apartment_no ASC, r.id ASC
  `).all();
  res.json(rows);
});

app.post('/api/residents', requireAdmin, (req, res) => {
  const { apartment_id, full_name, type, phone, email, create_account, username, password } = req.body;
  if (!apartment_id || !full_name || !type) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  if (create_account && (!username || !password || password.length < 4)) {
    return res.status(400).json({ errorKey: 'err_password_invalid' });
  }

  if (create_account) {
    const uExists = db.prepare('SELECT id FROM users WHERE username = ?').get(username.trim());
    if (uExists) {
      return res.status(400).json({ errorKey: 'err_username_exists' });
    }
  }

  db.exec('BEGIN TRANSACTION;');
  try {
    const info = db.prepare(`
      INSERT INTO residents (apartment_id, full_name, type, phone, email)
      VALUES (?, ?, ?, ?, ?)
    `).run(Number(apartment_id), full_name.trim(), type === 'tenant' ? 'tenant' : 'owner', (phone || '').trim(), (email || '').trim());

    const residentId = Number(info.lastInsertRowid);

    if (create_account) {
      const hash = bcrypt.hashSync(password, 10);
      db.prepare(`
        INSERT INTO users (username, password_hash, full_name, role, apartment_id, resident_id, language)
        VALUES (?, ?, ?, 'resident', ?, ?, 'tr')
      `).run(username.trim(), hash, full_name.trim(), Number(apartment_id), residentId);
    }

    db.exec('COMMIT;');
    res.json({ id: residentId, messageKey: 'msg_resident_added' });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(500).json({ errorKey: 'err_server' });
  }
});

app.put('/api/residents/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { apartment_id, full_name, type, phone, email } = req.body;
  if (!apartment_id || !full_name || !type) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  db.prepare(`
    UPDATE residents
    SET apartment_id = ?, full_name = ?, type = ?, phone = ?, email = ?
    WHERE id = ?
  `).run(Number(apartment_id), full_name.trim(), type === 'tenant' ? 'tenant' : 'owner', (phone || '').trim(), (email || '').trim(), id);

  db.prepare('UPDATE users SET apartment_id = ?, full_name = ? WHERE resident_id = ?').run(Number(apartment_id), full_name.trim(), id);
  res.json({ messageKey: 'msg_resident_updated' });
});

app.delete('/api/residents/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM users WHERE resident_id = ?').run(id);
  db.prepare('DELETE FROM residents WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_resident_deleted' });
});

app.post('/api/residents/:id/account', requireAdmin, (req, res) => {
  const residentId = Number(req.params.id);
  const { username, password } = req.body;
  if (!username || !password || password.length < 4) {
    return res.status(400).json({ errorKey: 'err_password_invalid' });
  }

  const resident = db.prepare('SELECT * FROM residents WHERE id = ?').get(residentId);
  if (!resident) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username.trim());
  if (existingUser) {
    return res.status(400).json({ errorKey: 'err_username_exists' });
  }

  const linkedUser = db.prepare('SELECT id FROM users WHERE resident_id = ?').get(residentId);
  if (linkedUser) {
    return res.status(400).json({ errorKey: 'err_account_exists' });
  }

  const hash = bcrypt.hashSync(password, 10);
  db.prepare(`
    INSERT INTO users (username, password_hash, full_name, role, apartment_id, resident_id, language)
    VALUES (?, ?, ?, 'resident', ?, ?, 'tr')
  `).run(username.trim(), hash, resident.full_name, resident.apartment_id, residentId);

  res.json({ messageKey: 'msg_user_added' });
});

app.get('/api/dues', requireAuth, (req, res) => {
  const user = req.session.user;
  const { month, status } = req.query;
  const today = todayStr();

  let sql = `
    SELECT d.*, a.apartment_no, a.owner_name, a.tenant_name
    FROM dues d
    JOIN apartments a ON a.id = d.apartment_id
    WHERE 1=1
  `;
  const params = [];

  if (user.role !== 'admin') {
    sql += ' AND d.apartment_id = ?';
    params.push(user.apartment_id || -1);
  }
  if (month && month !== 'all') {
    sql += ' AND d.month = ?';
    params.push(month);
  }

  sql += ' ORDER BY d.month DESC, a.apartment_no ASC';

  let rows = db.prepare(sql).all(...params).map(d => ({
    ...d,
    is_overdue: d.status === 'unpaid' && d.due_date < today
  }));

  if (status === 'paid') {
    rows = rows.filter(r => r.status === 'paid');
  } else if (status === 'unpaid') {
    rows = rows.filter(r => r.status === 'unpaid');
  } else if (status === 'overdue') {
    rows = rows.filter(r => r.is_overdue);
  }

  res.json(rows);
});

app.post('/api/dues/generate', requireAdmin, (req, res) => {
  const { month, due_date, apartment_id, amount } = req.body;
  if (!month || !due_date) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  let apartments = [];
  if (apartment_id && apartment_id !== 'all') {
    const apt = db.prepare('SELECT * FROM apartments WHERE id = ?').get(Number(apartment_id));
    if (apt) apartments.push(apt);
  } else {
    apartments = db.prepare("SELECT * FROM apartments WHERE status = 'occupied'").all();
  }

  if (apartments.length === 0) {
    return res.status(400).json({ errorKey: 'err_no_target_apartment' });
  }

  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO dues (apartment_id, month, amount, due_date, status)
    VALUES (?, ?, ?, ?, 'unpaid')
  `);

  let createdCount = 0;
  for (const apt of apartments) {
    const fee = amount && Number(amount) > 0 ? Number(amount) : apt.monthly_fee;
    const result = insertStmt.run(apt.id, month, fee, due_date);
    if (result.changes > 0) createdCount++;
  }

  if (createdCount === 0) {
    return res.status(400).json({ errorKey: 'err_dues_already_exist' });
  }

  res.json({ createdCount, messageKey: 'msg_dues_generated' });
});

app.post('/api/dues/:id/pay', requireAdmin, (req, res) => {
  const duesId = Number(req.params.id);
  const { payment_date, payer_name, description } = req.body;

  const due = db.prepare(`
    SELECT d.*, a.apartment_no, a.owner_name, a.tenant_name
    FROM dues d
    JOIN apartments a ON a.id = d.apartment_id
    WHERE d.id = ?
  `).get(duesId);

  if (!due) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }
  if (due.status === 'paid') {
    return res.status(400).json({ errorKey: 'err_already_paid' });
  }

  const payDate = payment_date || todayStr();
  const payer = (payer_name && payer_name.trim()) ? payer_name.trim() : (due.tenant_name || due.owner_name);
  const desc = (description && description.trim()) ? description.trim() : `${due.month} Aidat - Daire ${due.apartment_no}`;
  const receiptNo = `MKB-${Date.now().toString().slice(-6)}`;

  db.exec('BEGIN TRANSACTION;');
  try {
    db.prepare("UPDATE dues SET status = 'paid', paid_date = ? WHERE id = ?").run(payDate, duesId);

    const payRes = db.prepare(`
      INSERT INTO payments (apartment_id, dues_id, amount, payment_date, payer_name, payment_type, description, receipt_no)
      VALUES (?, ?, ?, ?, ?, 'dues', ?, ?)
    `).run(due.apartment_id, duesId, due.amount, payDate, payer, desc, receiptNo);

    const payId = Number(payRes.lastInsertRowid);

    db.prepare(`
      INSERT INTO income_expenses (type, category, title, amount, transaction_date, description, payment_id, bill_id)
      VALUES ('income', 'dues', ?, ?, ?, ?, ?, NULL)
    `).run(`Daire ${due.apartment_no} Aidat (${due.month})`, due.amount, payDate, desc, payId);

    db.exec('COMMIT;');
    res.json({ messageKey: 'msg_dues_paid' });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(500).json({ errorKey: 'err_server' });
  }
});

app.post('/api/dues/:id/pos-pay', requireAuth, (req, res) => {
  const duesId = Number(req.params.id);
  const user = req.session.user;
  const { card_holder, card_number, expiry, cvv, code_3d } = req.body;

  const due = db.prepare(`
    SELECT d.*, a.apartment_no
    FROM dues d
    JOIN apartments a ON a.id = d.apartment_id
    WHERE d.id = ?
  `).get(duesId);

  if (!due) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }
  if (user.role !== 'admin' && due.apartment_id !== user.apartment_id) {
    return res.status(403).json({ errorKey: 'err_forbidden' });
  }
  if (due.status === 'paid') {
    return res.status(400).json({ errorKey: 'err_already_paid' });
  }

  const cleanCard = String(card_number || '').replace(/\s+/g, '');
  const cleanExp = String(expiry || '').trim();
  const cleanCvv = String(cvv || '').trim();
  const holder = String(card_holder || '').trim();

  if (!holder || !/^\d{16}$/.test(cleanCard) || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(cleanExp) || !/^\d{3,4}$/.test(cleanCvv)) {
    return res.status(400).json({ errorKey: 'err_pos_card_invalid' });
  }

  const [expMonth, expYear] = cleanExp.split('/').map(Number);
  const now = new Date();
  const curYY = now.getFullYear() % 100;
  const curMM = now.getMonth() + 1;
  if (expYear < curYY || (expYear === curYY && expMonth < curMM)) {
    return res.status(400).json({ errorKey: 'err_pos_expired' });
  }

  if (String(code_3d || '').trim() !== '123456') {
    return res.status(400).json({ errorKey: 'err_pos_3d_invalid' });
  }

  const payDate = todayStr();
  const last4 = cleanCard.slice(-4);
  const desc = `Sanal POS (**** ${last4}) - ${due.month} Aidat - Daire ${due.apartment_no}`;
  const receiptNo = `POS-${Date.now().toString().slice(-6)}`;

  db.exec('BEGIN TRANSACTION;');
  try {
    db.prepare("UPDATE dues SET status = 'paid', paid_date = ? WHERE id = ?").run(payDate, duesId);

    const payRes = db.prepare(`
      INSERT INTO payments (apartment_id, dues_id, amount, payment_date, payer_name, payment_type, description, receipt_no)
      VALUES (?, ?, ?, ?, ?, 'dues', ?, ?)
    `).run(due.apartment_id, duesId, due.amount, payDate, holder, desc, receiptNo);

    const payId = Number(payRes.lastInsertRowid);

    db.prepare(`
      INSERT INTO income_expenses (type, category, title, amount, transaction_date, description, payment_id, bill_id)
      VALUES ('income', 'dues', ?, ?, ?, ?, ?, NULL)
    `).run(`Daire ${due.apartment_no} Aidat (${due.month})`, due.amount, payDate, desc, payId);

    db.exec('COMMIT;');

    const payment = db.prepare(`
      SELECT p.*, a.apartment_no
      FROM payments p
      JOIN apartments a ON a.id = p.apartment_id
      WHERE p.id = ?
    `).get(payId);

    res.json({ messageKey: 'msg_pos_success', payment });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(500).json({ errorKey: 'err_server' });
  }
});

app.delete('/api/dues/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const linkedPay = db.prepare('SELECT id FROM payments WHERE dues_id = ?').get(id);
  if (linkedPay) {
    return res.status(400).json({ errorKey: 'err_linked_transaction' });
  }
  db.prepare('DELETE FROM dues WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_dues_deleted' });
});

app.get('/api/bills', requireAdmin, (req, res) => {
  const rows = db.prepare('SELECT * FROM bills ORDER BY bill_date DESC, id DESC').all();
  res.json(rows);
});

app.post('/api/bills', requireAdmin, upload.single('document'), (req, res) => {
  const { title, category, amount, bill_date, due_date, status, description } = req.body;
  if (!title || !category || !amount || !bill_date || !due_date) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const docPath = req.file ? `/uploads/${req.file.filename}` : '';
  const billStatus = status === 'paid' ? 'paid' : 'unpaid';

  db.exec('BEGIN TRANSACTION;');
  try {
    const info = db.prepare(`
      INSERT INTO bills (title, category, amount, bill_date, due_date, status, description, document_path)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title.trim(), category, Number(amount), bill_date, due_date, billStatus, (description || '').trim(), docPath);

    const billId = Number(info.lastInsertRowid);

    if (billStatus === 'paid') {
      db.prepare(`
        INSERT INTO income_expenses (type, category, title, amount, transaction_date, description, payment_id, bill_id)
        VALUES ('expense', ?, ?, ?, ?, ?, NULL, ?)
      `).run(category, title.trim(), Number(amount), bill_date, (description || '').trim(), billId);
    }

    db.exec('COMMIT;');
    res.json({ id: billId, messageKey: 'msg_bill_added' });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(500).json({ errorKey: 'err_server' });
  }
});

app.put('/api/bills/:id', requireAdmin, upload.single('document'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM bills WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  const { title, category, amount, bill_date, due_date, status, description } = req.body;
  if (!title || !category || !amount || !bill_date || !due_date) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const docPath = req.file ? `/uploads/${req.file.filename}` : existing.document_path;
  const billStatus = status === 'paid' ? 'paid' : 'unpaid';

  db.exec('BEGIN TRANSACTION;');
  try {
    db.prepare(`
      UPDATE bills
      SET title = ?, category = ?, amount = ?, bill_date = ?, due_date = ?, status = ?, description = ?, document_path = ?
      WHERE id = ?
    `).run(title.trim(), category, Number(amount), bill_date, due_date, billStatus, (description || '').trim(), docPath, id);

    const existingIE = db.prepare('SELECT id FROM income_expenses WHERE bill_id = ?').get(id);
    if (billStatus === 'paid') {
      if (existingIE) {
        db.prepare(`
          UPDATE income_expenses
          SET category = ?, title = ?, amount = ?, transaction_date = ?, description = ?
          WHERE bill_id = ?
        `).run(category, title.trim(), Number(amount), bill_date, (description || '').trim(), id);
      } else {
        db.prepare(`
          INSERT INTO income_expenses (type, category, title, amount, transaction_date, description, payment_id, bill_id)
          VALUES ('expense', ?, ?, ?, ?, ?, NULL, ?)
        `).run(category, title.trim(), Number(amount), bill_date, (description || '').trim(), id);
      }
    } else if (existingIE) {
      db.prepare('DELETE FROM income_expenses WHERE bill_id = ?').run(id);
    }

    db.exec('COMMIT;');
    res.json({ messageKey: 'msg_bill_updated' });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(500).json({ errorKey: 'err_server' });
  }
});

app.delete('/api/bills/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT document_path FROM bills WHERE id = ?').get(id);
  db.prepare('DELETE FROM bills WHERE id = ?').run(id);
  if (existing && existing.document_path) {
    const filePath = path.join(__dirname, existing.document_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  res.json({ messageKey: 'msg_bill_deleted' });
});

app.get('/api/income-expenses', requireAdmin, (req, res) => {
  const items = db.prepare('SELECT * FROM income_expenses ORDER BY transaction_date DESC, id DESC').all();
  const totalIncome = db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM income_expenses WHERE type = 'income'").get().total;
  const totalExpense = db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM income_expenses WHERE type = 'expense'").get().total;
  res.json({
    items,
    summary: {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense
    }
  });
});

app.post('/api/income-expenses', requireAdmin, (req, res) => {
  const { type, category, title, amount, transaction_date, description } = req.body;
  if (!type || !category || !title || !amount || !transaction_date) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const info = db.prepare(`
    INSERT INTO income_expenses (type, category, title, amount, transaction_date, description, payment_id, bill_id)
    VALUES (?, ?, ?, ?, ?, ?, NULL, NULL)
  `).run(type === 'expense' ? 'expense' : 'income', category, title.trim(), Number(amount), transaction_date, (description || '').trim());

  res.json({ id: Number(info.lastInsertRowid), messageKey: 'msg_transaction_added' });
});

app.put('/api/income-expenses/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM income_expenses WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }
  if (existing.payment_id || existing.bill_id) {
    return res.status(400).json({ errorKey: 'err_linked_transaction' });
  }

  const { type, category, title, amount, transaction_date, description } = req.body;
  if (!type || !category || !title || !amount || !transaction_date) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  db.prepare(`
    UPDATE income_expenses
    SET type = ?, category = ?, title = ?, amount = ?, transaction_date = ?, description = ?
    WHERE id = ?
  `).run(type === 'expense' ? 'expense' : 'income', category, title.trim(), Number(amount), transaction_date, (description || '').trim(), id);

  res.json({ messageKey: 'msg_transaction_updated' });
});

app.delete('/api/income-expenses/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT payment_id, bill_id FROM income_expenses WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }
  if (existing.payment_id || existing.bill_id) {
    return res.status(400).json({ errorKey: 'err_linked_transaction' });
  }
  db.prepare('DELETE FROM income_expenses WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_transaction_deleted' });
});

app.get('/api/payments', requireAuth, (req, res) => {
  const user = req.session.user;
  let sql = `
    SELECT p.*, a.apartment_no
    FROM payments p
    JOIN apartments a ON a.id = p.apartment_id
  `;
  const params = [];
  if (user.role !== 'admin') {
    sql += ' WHERE p.apartment_id = ?';
    params.push(user.apartment_id || -1);
  }
  sql += ' ORDER BY p.payment_date DESC, p.id DESC';
  res.json(db.prepare(sql).all(...params));
});

app.post('/api/payments', requireAdmin, (req, res) => {
  const { apartment_id, dues_id, amount, payment_date, payer_name, payment_type, description } = req.body;
  if (!apartment_id || !amount || !payment_date || !payer_name || !payment_type) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const apt = db.prepare('SELECT apartment_no FROM apartments WHERE id = ?').get(Number(apartment_id));
  if (!apt) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  const receiptNo = `MKB-${Date.now().toString().slice(-6)}`;
  const linkedDueId = dues_id ? Number(dues_id) : null;

  db.exec('BEGIN TRANSACTION;');
  try {
    if (linkedDueId) {
      const due = db.prepare('SELECT * FROM dues WHERE id = ?').get(linkedDueId);
      if (due && due.status === 'paid') {
        db.exec('ROLLBACK;');
        return res.status(400).json({ errorKey: 'err_already_paid' });
      }
      db.prepare("UPDATE dues SET status = 'paid', paid_date = ? WHERE id = ?").run(payment_date, linkedDueId);
    }

    const payRes = db.prepare(`
      INSERT INTO payments (apartment_id, dues_id, amount, payment_date, payer_name, payment_type, description, receipt_no)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(Number(apartment_id), linkedDueId, Number(amount), payment_date, payer_name.trim(), payment_type, (description || '').trim(), receiptNo);

    const payId = Number(payRes.lastInsertRowid);
    const cat = mapPaymentCategory(payment_type);
    const title = `Daire ${apt.apartment_no} - ${payer_name.trim()}`;

    db.prepare(`
      INSERT INTO income_expenses (type, category, title, amount, transaction_date, description, payment_id, bill_id)
      VALUES ('income', ?, ?, ?, ?, ?, ?, NULL)
    `).run(cat, title, Number(amount), payment_date, (description || '').trim(), payId);

    db.exec('COMMIT;');
    res.json({ id: payId, receipt_no: receiptNo, messageKey: 'msg_payment_added' });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(500).json({ errorKey: 'err_server' });
  }
});

app.put('/api/payments/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM payments WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  const { apartment_id, amount, payment_date, payer_name, payment_type, description } = req.body;
  if (!apartment_id || !amount || !payment_date || !payer_name || !payment_type) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const apt = db.prepare('SELECT apartment_no FROM apartments WHERE id = ?').get(Number(apartment_id));
  if (!apt) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  db.exec('BEGIN TRANSACTION;');
  try {
    db.prepare(`
      UPDATE payments
      SET apartment_id = ?, amount = ?, payment_date = ?, payer_name = ?, payment_type = ?, description = ?
      WHERE id = ?
    `).run(Number(apartment_id), Number(amount), payment_date, payer_name.trim(), payment_type, (description || '').trim(), id);

    if (existing.dues_id) {
      db.prepare('UPDATE dues SET paid_date = ? WHERE id = ?').run(payment_date, existing.dues_id);
    }

    const cat = mapPaymentCategory(payment_type);
    const title = `Daire ${apt.apartment_no} - ${payer_name.trim()}`;
    db.prepare(`
      UPDATE income_expenses
      SET category = ?, title = ?, amount = ?, transaction_date = ?, description = ?
      WHERE payment_id = ?
    `).run(cat, title, Number(amount), payment_date, (description || '').trim(), id);

    db.exec('COMMIT;');
    res.json({ messageKey: 'msg_payment_updated' });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(500).json({ errorKey: 'err_server' });
  }
});

app.delete('/api/payments/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT dues_id FROM payments WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  db.exec('BEGIN TRANSACTION;');
  try {
    if (existing.dues_id) {
      db.prepare("UPDATE dues SET status = 'unpaid', paid_date = NULL WHERE id = ?").run(existing.dues_id);
    }
    db.prepare('DELETE FROM payments WHERE id = ?').run(id);
    db.exec('COMMIT;');
    res.json({ messageKey: 'msg_payment_deleted' });
  } catch (err) {
    db.exec('ROLLBACK;');
    res.status(500).json({ errorKey: 'err_server' });
  }
});

app.get('/api/announcements', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM announcements ORDER BY announcement_date DESC, id DESC').all();
  res.json(rows);
});

app.post('/api/announcements', requireAdmin, (req, res) => {
  const { title, content, announcement_date } = req.body;
  if (!title || !content || !announcement_date) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }
  const info = db.prepare(`
    INSERT INTO announcements (title, content, announcement_date, created_by)
    VALUES (?, ?, ?, ?)
  `).run(title.trim(), content.trim(), announcement_date, req.session.user.full_name);
  res.json({ id: Number(info.lastInsertRowid), messageKey: 'msg_announcement_added' });
});

app.put('/api/announcements/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { title, content, announcement_date } = req.body;
  if (!title || !content || !announcement_date) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }
  db.prepare('UPDATE announcements SET title = ?, content = ?, announcement_date = ? WHERE id = ?').run(title.trim(), content.trim(), announcement_date, id);
  res.json({ messageKey: 'msg_announcement_updated' });
});

app.delete('/api/announcements/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM announcements WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_announcement_deleted' });
});

app.get('/api/complaints', requireAuth, (req, res) => {
  const user = req.session.user;
  let sql = `
    SELECT c.*, a.apartment_no, u.full_name AS resident_name
    FROM complaints c
    JOIN apartments a ON a.id = c.apartment_id
    JOIN users u ON u.id = c.user_id
  `;
  const params = [];
  if (user.role !== 'admin') {
    sql += ' WHERE c.apartment_id = ?';
    params.push(user.apartment_id || -1);
  }
  sql += ' ORDER BY c.created_at DESC, c.id DESC';
  res.json(db.prepare(sql).all(...params));
});

app.post('/api/complaints', requireAuth, (req, res) => {
  const user = req.session.user;
  const { title, description, apartment_id } = req.body;
  if (!title || !description) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const targetAptId = user.role === 'admin' ? Number(apartment_id) : user.apartment_id;
  if (!targetAptId) {
    return res.status(400).json({ errorKey: 'err_apartment_required' });
  }

  const today = todayStr();
  const info = db.prepare(`
    INSERT INTO complaints (apartment_id, user_id, title, description, status, admin_reply, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'pending', '', ?, ?)
  `).run(targetAptId, user.id, title.trim(), description.trim(), today, today);

  res.json({ id: Number(info.lastInsertRowid), messageKey: 'msg_complaint_added' });
});

app.put('/api/complaints/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status, admin_reply } = req.body;
  if (!['pending', 'in_progress', 'resolved'].includes(status)) {
    return res.status(400).json({ errorKey: 'err_invalid_data' });
  }
  db.prepare(`
    UPDATE complaints
    SET status = ?, admin_reply = ?, updated_at = ?
    WHERE id = ?
  `).run(status, (admin_reply || '').trim(), todayStr(), id);
  res.json({ messageKey: 'msg_complaint_updated' });
});

app.delete('/api/complaints/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const user = req.session.user;
  const comp = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
  if (!comp) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }
  if (user.role !== 'admin' && (comp.user_id !== user.id || comp.status !== 'pending')) {
    return res.status(403).json({ errorKey: 'err_forbidden' });
  }
  db.prepare('DELETE FROM complaints WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_complaint_deleted' });
});

function buildReportData(type, period, month, year) {
  const filterVal = period === 'yearly' ? year : month;
  const dateLen = period === 'yearly' ? 4 : 7;

  if (type === 'dues') {
    const rows = db.prepare(`
      SELECT d.id, a.apartment_no, d.month AS date_col, d.due_date, d.status, d.amount, COALESCE(d.paid_date, '-') AS extra
      FROM dues d
      JOIN apartments a ON a.id = d.apartment_id
      WHERE substr(d.month, 1, ?) = ?
      ORDER BY d.month DESC, a.apartment_no ASC
    `).all(dateLen, filterVal);
    return rows;
  }

  if (type === 'income' || type === 'expense') {
    const rows = db.prepare(`
      SELECT id, title, category, transaction_date AS date_col, amount, description AS extra
      FROM income_expenses
      WHERE type = ? AND substr(transaction_date, 1, ?) = ?
      ORDER BY transaction_date DESC, id DESC
    `).all(type, dateLen, filterVal);
    return rows;
  }

  if (type === 'bills') {
    const rows = db.prepare(`
      SELECT id, title, category, bill_date AS date_col, due_date, status, amount, description AS extra
      FROM bills
      WHERE substr(bill_date, 1, ?) = ?
      ORDER BY bill_date DESC, id DESC
    `).all(dateLen, filterVal);
    return rows;
  }

  const rows = db.prepare(`
    SELECT p.id, a.apartment_no, p.payer_name, p.payment_type AS category, p.payment_date AS date_col, p.amount, p.receipt_no AS extra
    FROM payments p
    JOIN apartments a ON a.id = p.apartment_id
    WHERE substr(p.payment_date, 1, ?) = ?
    ORDER BY p.payment_date DESC, p.id DESC
  `).all(dateLen, filterVal);
  return rows;
}

const reportLabels = {
  tr: {
    dues: 'Aidat Raporu',
    income: 'Gelir Raporu',
    expense: 'Gider Raporu',
    bills: 'Fatura Raporu',
    payments: 'Ödeme Raporu',
    period: 'Dönem',
    total: 'Toplam Tutar',
    count: 'Kayıt Sayısı',
    currency: 'TL',
    paid: 'Ödendi',
    unpaid: 'Ödenmedi',
    apt: 'Daire',
    date: 'Tarih',
    title: 'Başlık / Kişi',
    category: 'Tür / Durum',
    amount: 'Tutar',
    extra: 'Detay'
  },
  en: {
    dues: 'Maintenance Fees Report',
    income: 'Income Report',
    expense: 'Expense Report',
    bills: 'Bills Report',
    payments: 'Payments Report',
    period: 'Period',
    total: 'Total Amount',
    count: 'Record Count',
    currency: 'TRY',
    paid: 'Paid',
    unpaid: 'Unpaid',
    apt: 'Apt',
    date: 'Date',
    title: 'Title / Payer',
    category: 'Type / Status',
    amount: 'Amount',
    extra: 'Details'
  }
};

function formatReportRows(type, rows, lbl) {
  return rows.map(r => {
    if (type === 'dues') {
      return {
        date: r.date_col,
        title: `${lbl.apt} ${r.apartment_no}`,
        category: r.status === 'paid' ? lbl.paid : lbl.unpaid,
        amount: Number(r.amount),
        extra: `${r.due_date} / ${r.extra}`
      };
    }
    if (type === 'bills') {
      return {
        date: r.date_col,
        title: r.title,
        category: `${r.category} (${r.status === 'paid' ? lbl.paid : lbl.unpaid})`,
        amount: Number(r.amount),
        extra: r.extra || '-'
      };
    }
    if (type === 'payments') {
      return {
        date: r.date_col,
        title: `${lbl.apt} ${r.apartment_no} - ${r.payer_name}`,
        category: r.category,
        amount: Number(r.amount),
        extra: r.extra
      };
    }
    return {
      date: r.date_col,
      title: r.title,
      category: r.category,
      amount: Number(r.amount),
      extra: r.extra || '-'
    };
  });
}

app.get('/api/reports', requireAdmin, (req, res) => {
  const { type = 'dues', period = 'monthly', month = currentMonthStr(), year = String(new Date().getFullYear()) } = req.query;
  const rows = buildReportData(type, period, month, year);
  const totalAmount = rows.reduce((s, r) => s + Number(r.amount || 0), 0);
  res.json({ rows, totalAmount, count: rows.length });
});

app.get('/api/reports/export/pdf', requireAdmin, (req, res) => {
  const { type = 'dues', period = 'monthly', month = currentMonthStr(), year = String(new Date().getFullYear()), lang = 'tr' } = req.query;
  const l = lang === 'en' ? 'en' : 'tr';
  const lbl = reportLabels[l];
  const settings = db.prepare('SELECT apartment_name FROM settings WHERE id = 1').get();
  const rawRows = buildReportData(type, period, month, year);
  const rows = formatReportRows(type, rawRows, lbl);
  const totalAmount = rows.reduce((s, r) => s + r.amount, 0);
  const periodValue = period === 'yearly' ? year : month;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="rapor_${type}_${periodValue}.pdf"`);

  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  doc.pipe(res);

  const fontPath = 'C:\\Windows\\Fonts\\arial.ttf';
  const boldFontPath = 'C:\\Windows\\Fonts\\arialbd.ttf';
  if (fs.existsSync(fontPath)) {
    doc.registerFont('Regular', fontPath);
    doc.registerFont('Bold', fs.existsSync(boldFontPath) ? boldFontPath : fontPath);
  } else {
    doc.registerFont('Regular', 'Helvetica');
    doc.registerFont('Bold', 'Helvetica-Bold');
  }

  doc.font('Bold').fontSize(16).fillColor('#102542').text(settings.apartment_name);
  doc.fontSize(13).text(lbl[type] || lbl.dues);
  doc.font('Regular').fontSize(10).fillColor('#333333').text(`${lbl.period}: ${periodValue}   |   ${lbl.count}: ${rows.length}   |   ${lbl.total}: ${totalAmount.toFixed(2)} ${lbl.currency}`);
  doc.moveDown(1);

  const startX = 40;
  let y = doc.y;
  const cols = [75, 165, 115, 75, 85];

  doc.rect(startX, y, 515, 22).fill('#102542');
  doc.fillColor('#ffffff').font('Bold').fontSize(9);
  doc.text(lbl.date, startX + 5, y + 6, { width: cols[0] });
  doc.text(lbl.title, startX + cols[0] + 5, y + 6, { width: cols[1] });
  doc.text(lbl.category, startX + cols[0] + cols[1] + 5, y + 6, { width: cols[2] });
  doc.text(lbl.amount, startX + cols[0] + cols[1] + cols[2] + 5, y + 6, { width: cols[3] });
  doc.text(lbl.extra, startX + cols[0] + cols[1] + cols[2] + cols[3] + 5, y + 6, { width: cols[4] });

  y += 24;
  doc.font('Regular').fontSize(8.5).fillColor('#111111');

  rows.forEach((row, idx) => {
    if (y > 760) {
      doc.addPage();
      y = 40;
    }
    if (idx % 2 === 1) {
      doc.rect(startX, y, 515, 20).fill('#f4f6f9');
      doc.fillColor('#111111');
    }
    doc.text(String(row.date), startX + 5, y + 5, { width: cols[0] - 6, ellipsis: true });
    doc.text(String(row.title), startX + cols[0] + 5, y + 5, { width: cols[1] - 6, ellipsis: true });
    doc.text(String(row.category), startX + cols[0] + cols[1] + 5, y + 5, { width: cols[2] - 6, ellipsis: true });
    doc.text(`${row.amount.toFixed(2)} ${lbl.currency}`, startX + cols[0] + cols[1] + cols[2] + 5, y + 5, { width: cols[3] - 6, ellipsis: true });
    doc.text(String(row.extra), startX + cols[0] + cols[1] + cols[2] + cols[3] + 5, y + 5, { width: cols[4] - 6, ellipsis: true });
    y += 20;
  });

  doc.end();
});

app.get('/api/reports/export/excel', requireAdmin, async (req, res) => {
  const { type = 'dues', period = 'monthly', month = currentMonthStr(), year = String(new Date().getFullYear()), lang = 'tr' } = req.query;
  const l = lang === 'en' ? 'en' : 'tr';
  const lbl = reportLabels[l];
  const rawRows = buildReportData(type, period, month, year);
  const rows = formatReportRows(type, rawRows, lbl);
  const totalAmount = rows.reduce((s, r) => s + r.amount, 0);
  const periodValue = period === 'yearly' ? year : month;

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(lbl[type] || 'Report');

  sheet.columns = [
    { header: lbl.date, key: 'date', width: 16 },
    { header: lbl.title, key: 'title', width: 32 },
    { header: lbl.category, key: 'category', width: 22 },
    { header: `${lbl.amount} (${lbl.currency})`, key: 'amount', width: 18 },
    { header: lbl.extra, key: 'extra', width: 28 }
  ];

  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF102542' } };

  for (const r of rows) {
    sheet.addRow(r);
  }

  const totalRow = sheet.addRow({ date: '', title: '', category: lbl.total, amount: totalAmount, extra: '' });
  totalRow.font = { bold: true };

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="rapor_${type}_${periodValue}.xlsx"`);
  await workbook.xlsx.write(res);
  res.end();
});

app.get('/api/settings', requireAuth, (req, res) => {
  const settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  res.json(settings);
});

app.put('/api/settings', requireAdmin, (req, res) => {
  const { apartment_name, apartment_address, manager_name, manager_phone, manager_email, default_fee } = req.body;
  if (!apartment_name || !apartment_address || !manager_name || !default_fee) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  db.prepare(`
    UPDATE settings
    SET apartment_name = ?, apartment_address = ?, manager_name = ?, manager_phone = ?, manager_email = ?, default_fee = ?
    WHERE id = 1
  `).run(apartment_name.trim(), apartment_address.trim(), manager_name.trim(), (manager_phone || '').trim(), (manager_email || '').trim(), Number(default_fee));

  const updated = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  res.json({ settings: updated, messageKey: 'msg_settings_updated' });
});

app.get('/api/users', requireAdmin, (req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.username, u.full_name, u.role, u.apartment_id, u.language, a.apartment_no
    FROM users u
    LEFT JOIN apartments a ON a.id = u.apartment_id
    ORDER BY u.role ASC, u.id ASC
  `).all();
  res.json(rows);
});

app.post('/api/users', requireAdmin, (req, res) => {
  const { username, password, full_name, role, apartment_id } = req.body;
  if (!username || !password || password.length < 4 || !full_name || !role) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username.trim());
  if (existing) {
    return res.status(400).json({ errorKey: 'err_username_exists' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const aptId = role === 'resident' && apartment_id ? Number(apartment_id) : null;
  const info = db.prepare(`
    INSERT INTO users (username, password_hash, full_name, role, apartment_id, language)
    VALUES (?, ?, ?, ?, ?, 'tr')
  `).run(username.trim(), hash, full_name.trim(), role === 'admin' ? 'admin' : 'resident', aptId);

  res.json({ id: Number(info.lastInsertRowid), messageKey: 'msg_user_added' });
});

app.delete('/api/users/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (id === req.session.user.id) {
    return res.status(400).json({ errorKey: 'err_cannot_delete_self' });
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_user_deleted' });
});

app.get('/api/maintenance', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM maintenance_tasks ORDER BY created_at DESC, id DESC').all();
  res.json(rows);
});

app.post('/api/maintenance', requireAuth, (req, res) => {
  const user = req.session.user;
  const { title, area, priority, status, assigned_to, estimated_cost, scheduled_date, notes } = req.body;
  if (!title || !area) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  let reportedBy = user.full_name;
  if (user.apartment_id) {
    const apt = db.prepare('SELECT apartment_no FROM apartments WHERE id = ?').get(user.apartment_id);
    if (apt) reportedBy = `Daire ${apt.apartment_no} - ${user.full_name}`;
  }

  const isAdmin = user.role === 'admin';
  const taskPriority = ['low', 'medium', 'high'].includes(priority) ? priority : 'medium';
  const taskStatus = isAdmin && ['reported', 'scheduled', 'in_progress', 'completed'].includes(status) ? status : 'reported';
  const today = todayStr();
  const compDate = taskStatus === 'completed' ? today : '';

  const info = db.prepare(`
    INSERT INTO maintenance_tasks (title, area, priority, status, reported_by, assigned_to, estimated_cost, scheduled_date, completed_date, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    title.trim(),
    area,
    taskPriority,
    taskStatus,
    reportedBy,
    isAdmin ? (assigned_to || '').trim() : '',
    isAdmin ? Number(estimated_cost || 0) : 0,
    isAdmin ? (scheduled_date || '') : '',
    compDate,
    (notes || '').trim(),
    today
  );

  res.json({ id: Number(info.lastInsertRowid), messageKey: 'msg_maintenance_added' });
});

app.put('/api/maintenance/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM maintenance_tasks WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  const { title, area, priority, status, assigned_to, estimated_cost, scheduled_date, notes } = req.body;
  if (!title || !area) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const taskPriority = ['low', 'medium', 'high'].includes(priority) ? priority : existing.priority;
  const taskStatus = ['reported', 'scheduled', 'in_progress', 'completed'].includes(status) ? status : existing.status;
  const compDate = taskStatus === 'completed' ? (existing.completed_date || todayStr()) : '';

  db.prepare(`
    UPDATE maintenance_tasks
    SET title = ?, area = ?, priority = ?, status = ?, assigned_to = ?, estimated_cost = ?, scheduled_date = ?, completed_date = ?, notes = ?
    WHERE id = ?
  `).run(
    title.trim(),
    area,
    taskPriority,
    taskStatus,
    (assigned_to || '').trim(),
    Number(estimated_cost || 0),
    scheduled_date || '',
    compDate,
    (notes || '').trim(),
    id
  );

  res.json({ messageKey: 'msg_maintenance_updated' });
});

app.delete('/api/maintenance/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM maintenance_tasks WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_maintenance_deleted' });
});

function nowTimeStr() {
  const d = new Date();
  return `${todayStr()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function logParkingAction(spotId, spotCode, floor, action, vehiclePlate, apartmentId) {
  let aptNo = null;
  if (apartmentId) {
    const a = db.prepare('SELECT apartment_no FROM apartments WHERE id = ?').get(Number(apartmentId));
    if (a) aptNo = a.apartment_no;
  }
  db.prepare(`
    INSERT INTO parking_logs (spot_id, spot_code, floor, action, vehicle_plate, apartment_no, log_time)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(spotId, spotCode, floor || 'ground', action, vehiclePlate || '-', aptNo, nowTimeStr());
}

app.get('/api/parking', requireAuth, (req, res) => {
  const spots = db.prepare(`
    SELECT p.*, a.apartment_no, a.owner_name, a.tenant_name
    FROM parking_spots p
    LEFT JOIN apartments a ON a.id = p.apartment_id
    ORDER BY p.floor ASC, p.spot_code ASC
  `).all();
  const logs = db.prepare('SELECT * FROM parking_logs ORDER BY id DESC LIMIT 12').all();
  res.json({ spots, logs });
});

app.post('/api/parking', requireAdmin, (req, res) => {
  const { spot_code, apartment_id, vehicle_plate, vehicle_model, spot_type, status, floor, is_overdue, notes } = req.body;
  if (!spot_code || !spot_type) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const code = spot_code.trim().toUpperCase();
  const existing = db.prepare('SELECT id FROM parking_spots WHERE spot_code = ?').get(code);
  if (existing) {
    return res.status(400).json({ errorKey: 'err_spot_exists' });
  }

  const spotFloor = floor === 'b1' ? 'b1' : 'ground';
  const spotStatus = status === 'occupied' ? 'occupied' : 'available';
  const plate = (vehicle_plate || '').trim().toUpperCase();
  const aptId = apartment_id ? Number(apartment_id) : null;

  const info = db.prepare(`
    INSERT INTO parking_spots (spot_code, apartment_id, vehicle_plate, vehicle_model, spot_type, status, floor, is_overdue, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    code,
    aptId,
    plate,
    (vehicle_model || '').trim(),
    ['resident', 'guest', 'disabled'].includes(spot_type) ? spot_type : 'resident',
    spotStatus,
    spotFloor,
    is_overdue ? 1 : 0,
    (notes || '').trim()
  );

  const newId = Number(info.lastInsertRowid);
  if (spotStatus === 'occupied') {
    logParkingAction(newId, code, spotFloor, 'IN', plate, aptId);
  }

  res.json({ id: newId, messageKey: 'msg_parking_added' });
});

app.put('/api/parking/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const user = req.session.user;
  const existing = db.prepare('SELECT * FROM parking_spots WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  if (user.role !== 'admin') {
    if (!user.apartment_id || existing.apartment_id !== user.apartment_id) {
      return res.status(403).json({ errorKey: 'err_forbidden' });
    }
    const { vehicle_plate, vehicle_model } = req.body;
    const plate = (vehicle_plate || '').trim().toUpperCase();
    const newStatus = plate ? 'occupied' : 'available';
    db.prepare(`
      UPDATE parking_spots
      SET vehicle_plate = ?, vehicle_model = ?, status = ?
      WHERE id = ?
    `).run(plate, (vehicle_model || '').trim(), newStatus, id);
    if (existing.status !== newStatus) {
      logParkingAction(id, existing.spot_code, existing.floor, newStatus === 'occupied' ? 'IN' : 'OUT', plate || existing.vehicle_plate, existing.apartment_id);
    }
    return res.json({ messageKey: 'msg_parking_updated' });
  }

  const { spot_code, apartment_id, vehicle_plate, vehicle_model, spot_type, status, floor, is_overdue, notes } = req.body;
  if (!spot_code || !spot_type) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const code = spot_code.trim().toUpperCase();
  const dup = db.prepare('SELECT id FROM parking_spots WHERE spot_code = ? AND id != ?').get(code, id);
  if (dup) {
    return res.status(400).json({ errorKey: 'err_spot_exists' });
  }

  const spotFloor = floor === 'b1' ? 'b1' : 'ground';
  const spotStatus = status === 'occupied' ? 'occupied' : 'available';
  const plate = (vehicle_plate || '').trim().toUpperCase();
  const aptId = apartment_id ? Number(apartment_id) : null;

  db.prepare(`
    UPDATE parking_spots
    SET spot_code = ?, apartment_id = ?, vehicle_plate = ?, vehicle_model = ?, spot_type = ?, status = ?, floor = ?, is_overdue = ?, notes = ?
    WHERE id = ?
  `).run(
    code,
    aptId,
    plate,
    (vehicle_model || '').trim(),
    ['resident', 'guest', 'disabled'].includes(spot_type) ? spot_type : 'resident',
    spotStatus,
    spotFloor,
    is_overdue ? 1 : 0,
    (notes || '').trim(),
    id
  );

  if (existing.status !== spotStatus) {
    logParkingAction(id, code, spotFloor, spotStatus === 'occupied' ? 'IN' : 'OUT', plate || existing.vehicle_plate, aptId);
  }

  res.json({ messageKey: 'msg_parking_updated' });
});

app.post('/api/parking/:id/toggle', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const user = req.session.user;
  const existing = db.prepare('SELECT * FROM parking_spots WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }
  if (user.role !== 'admin' && (!user.apartment_id || existing.apartment_id !== user.apartment_id)) {
    return res.status(403).json({ errorKey: 'err_forbidden' });
  }

  const newStatus = existing.status === 'occupied' ? 'available' : 'occupied';
  const newOverdue = newStatus === 'available' ? 0 : existing.is_overdue;
  db.prepare('UPDATE parking_spots SET status = ?, is_overdue = ? WHERE id = ?').run(newStatus, newOverdue, id);
  logParkingAction(id, existing.spot_code, existing.floor, newStatus === 'occupied' ? 'IN' : 'OUT', existing.vehicle_plate, existing.apartment_id);
  res.json({ status: newStatus, messageKey: 'msg_parking_updated' });
});

app.delete('/api/parking/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM parking_spots WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_parking_deleted' });
});

app.get('/api/meetings', requireAuth, (req, res) => {
  const user = req.session.user;
  const meetings = db.prepare('SELECT * FROM meetings ORDER BY meeting_date DESC, id DESC').all();

  const result = meetings.map(m => {
    const votes = db.prepare(`
      SELECT v.vote, v.voted_at, v.apartment_id, a.apartment_no
      FROM meeting_votes v
      JOIN apartments a ON a.id = v.apartment_id
      WHERE v.meeting_id = ?
      ORDER BY a.apartment_no ASC
    `).all(m.id);

    const counts = {
      yes: votes.filter(v => v.vote === 'yes').length,
      no: votes.filter(v => v.vote === 'no').length,
      abstain: votes.filter(v => v.vote === 'abstain').length,
      total: votes.length
    };

    const myVoteObj = user.apartment_id ? votes.find(v => v.apartment_id === user.apartment_id) : null;

    return {
      ...m,
      counts,
      my_vote: myVoteObj ? myVoteObj.vote : null,
      votes: user.role === 'admin' ? votes : []
    };
  });

  res.json(result);
});

app.post('/api/meetings', requireAdmin, (req, res) => {
  const { title, meeting_date, meeting_time, location, agenda, decision_notes, status, poll_question } = req.body;
  if (!title || !meeting_date || !meeting_time || !location || !agenda) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const mStatus = ['upcoming', 'voting_open', 'completed'].includes(status) ? status : 'upcoming';
  const info = db.prepare(`
    INSERT INTO meetings (title, meeting_date, meeting_time, location, agenda, decision_notes, status, poll_question, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    title.trim(),
    meeting_date,
    meeting_time,
    location.trim(),
    agenda.trim(),
    (decision_notes || '').trim(),
    mStatus,
    (poll_question || '').trim(),
    req.session.user.full_name
  );

  res.json({ id: Number(info.lastInsertRowid), messageKey: 'msg_meeting_added' });
});

app.put('/api/meetings/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM meetings WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }

  const { title, meeting_date, meeting_time, location, agenda, decision_notes, status, poll_question } = req.body;
  if (!title || !meeting_date || !meeting_time || !location || !agenda) {
    return res.status(400).json({ errorKey: 'err_fill_required' });
  }

  const mStatus = ['upcoming', 'voting_open', 'completed'].includes(status) ? status : existing.status;
  db.prepare(`
    UPDATE meetings
    SET title = ?, meeting_date = ?, meeting_time = ?, location = ?, agenda = ?, decision_notes = ?, status = ?, poll_question = ?
    WHERE id = ?
  `).run(
    title.trim(),
    meeting_date,
    meeting_time,
    location.trim(),
    agenda.trim(),
    (decision_notes || '').trim(),
    mStatus,
    (poll_question || '').trim(),
    id
  );

  res.json({ messageKey: 'msg_meeting_updated' });
});

app.delete('/api/meetings/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM meetings WHERE id = ?').run(id);
  res.json({ messageKey: 'msg_meeting_deleted' });
});

app.post('/api/meetings/:id/vote', requireAuth, (req, res) => {
  const meetingId = Number(req.params.id);
  const user = req.session.user;
  const { vote, apartment_id } = req.body;

  if (!['yes', 'no', 'abstain'].includes(vote)) {
    return res.status(400).json({ errorKey: 'err_invalid_data' });
  }

  const meeting = db.prepare('SELECT * FROM meetings WHERE id = ?').get(meetingId);
  if (!meeting) {
    return res.status(404).json({ errorKey: 'err_not_found' });
  }
  if (meeting.status !== 'voting_open') {
    return res.status(400).json({ errorKey: 'err_voting_closed' });
  }

  const targetAptId = user.role === 'admin' && apartment_id ? Number(apartment_id) : user.apartment_id;
  if (!targetAptId) {
    return res.status(400).json({ errorKey: 'err_apartment_required' });
  }

  db.prepare(`
    INSERT INTO meeting_votes (meeting_id, apartment_id, user_id, vote, voted_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(meeting_id, apartment_id) DO UPDATE SET
      vote = excluded.vote,
      user_id = excluded.user_id,
      voted_at = excluded.voted_at
  `).run(meetingId, targetAptId, user.id, vote, todayStr());

  res.json({ messageKey: 'msg_vote_saved' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
