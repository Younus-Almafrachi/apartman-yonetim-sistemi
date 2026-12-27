const path = require('path');
const bcrypt = require('bcryptjs');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, 'apartman.db'));
db.exec('PRAGMA foreign_keys = ON;');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      apartment_name TEXT NOT NULL,
      apartment_address TEXT NOT NULL,
      manager_name TEXT NOT NULL,
      manager_phone TEXT NOT NULL,
      manager_email TEXT NOT NULL,
      default_fee REAL NOT NULL DEFAULT 750
    );

    CREATE TABLE IF NOT EXISTS apartments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      apartment_no INTEGER NOT NULL UNIQUE,
      floor INTEGER NOT NULL,
      owner_name TEXT NOT NULL,
      tenant_name TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      resident_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL CHECK (status IN ('occupied', 'empty')),
      monthly_fee REAL NOT NULL DEFAULT 750
    );

    CREATE TABLE IF NOT EXISTS residents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      apartment_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('owner', 'tenant')),
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'resident')),
      apartment_id INTEGER,
      resident_id INTEGER,
      language TEXT NOT NULL DEFAULT 'tr' CHECK (language IN ('tr', 'en')),
      FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE SET NULL,
      FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS dues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      apartment_id INTEGER NOT NULL,
      month TEXT NOT NULL,
      amount REAL NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('paid', 'unpaid')),
      paid_date TEXT,
      UNIQUE(apartment_id, month),
      FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      amount REAL NOT NULL,
      bill_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('paid', 'unpaid')),
      description TEXT DEFAULT '',
      document_path TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      apartment_id INTEGER NOT NULL,
      dues_id INTEGER,
      amount REAL NOT NULL,
      payment_date TEXT NOT NULL,
      payer_name TEXT NOT NULL,
      payment_type TEXT NOT NULL CHECK (payment_type IN ('dues', 'extra', 'other')),
      description TEXT DEFAULT '',
      receipt_no TEXT NOT NULL,
      FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE,
      FOREIGN KEY (dues_id) REFERENCES dues(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS income_expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      transaction_date TEXT NOT NULL,
      description TEXT DEFAULT '',
      payment_id INTEGER UNIQUE,
      bill_id INTEGER UNIQUE,
      FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE,
      FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      announcement_date TEXT NOT NULL,
      created_by TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      apartment_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved')),
      admin_reply TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS maintenance_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      area TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
      status TEXT NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'scheduled', 'in_progress', 'completed')),
      reported_by TEXT NOT NULL,
      assigned_to TEXT DEFAULT '',
      estimated_cost REAL NOT NULL DEFAULT 0,
      scheduled_date TEXT DEFAULT '',
      completed_date TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS parking_spots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      spot_code TEXT NOT NULL UNIQUE,
      apartment_id INTEGER,
      vehicle_plate TEXT DEFAULT '',
      vehicle_model TEXT DEFAULT '',
      spot_type TEXT NOT NULL DEFAULT 'resident' CHECK (spot_type IN ('resident', 'guest', 'disabled')),
      status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('occupied', 'available')),
      floor TEXT NOT NULL DEFAULT 'ground',
      is_overdue INTEGER NOT NULL DEFAULT 0,
      notes TEXT DEFAULT '',
      FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS parking_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      spot_id INTEGER,
      spot_code TEXT NOT NULL,
      floor TEXT NOT NULL DEFAULT 'ground',
      action TEXT NOT NULL CHECK (action IN ('IN', 'OUT')),
      vehicle_plate TEXT DEFAULT '',
      apartment_no INTEGER,
      log_time TEXT NOT NULL,
      FOREIGN KEY (spot_id) REFERENCES parking_spots(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS meetings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      meeting_date TEXT NOT NULL,
      meeting_time TEXT NOT NULL,
      location TEXT NOT NULL,
      agenda TEXT NOT NULL,
      decision_notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'voting_open', 'completed')),
      poll_question TEXT DEFAULT '',
      created_by TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meeting_votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meeting_id INTEGER NOT NULL,
      apartment_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      vote TEXT NOT NULL CHECK (vote IN ('yes', 'no', 'abstain')),
      voted_at TEXT NOT NULL,
      UNIQUE(meeting_id, apartment_id),
      FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
      FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const parkCols = db.prepare('PRAGMA table_info(parking_spots)').all().map(c => c.name);
  if (!parkCols.includes('floor')) {
    db.exec("ALTER TABLE parking_spots ADD COLUMN floor TEXT NOT NULL DEFAULT 'ground';");
  }
  if (!parkCols.includes('is_overdue')) {
    db.exec('ALTER TABLE parking_spots ADD COLUMN is_overdue INTEGER NOT NULL DEFAULT 0;');
  }

  const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
  if (userCount === 0) {
    seedData();
  }
  seedExtraModules();
}

function formatMonth(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatDateStr(y, m, d) {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function seedData() {
  db.exec('BEGIN TRANSACTION;');
  try {
    db.prepare(`
      INSERT INTO settings (id, apartment_name, apartment_address, manager_name, manager_phone, manager_email, default_fee)
      VALUES (1, ?, ?, ?, ?, ?, ?)
    `).run(
      'Çatal Apartmanı',
      'Atatürk Caddesi No: 42, Çankaya / Ankara',
      'Ahmet Yılmaz',
      '0532 100 20 30',
      'yonetici@catalapartmani.com',
      750
    );

    const aptData = [
      [1, 1, 'Mehmet Kaya', '', '0532 211 10 01', 3, 'occupied', 750],
      [2, 1, 'Ayşe Demir', 'Can Yıldız', '0533 211 10 02', 2, 'occupied', 750],
      [3, 1, 'Hasan Çelik', '', '0534 211 10 03', 4, 'occupied', 750],
      [4, 2, 'Fatma Şahin', 'Elif Arslan', '0535 211 10 04', 2, 'occupied', 750],
      [5, 2, 'Mustafa Aydın', '', '0536 211 10 05', 3, 'occupied', 750],
      [6, 2, 'Zeynep Koç', '', '0537 211 10 06', 0, 'empty', 750],
      [7, 3, 'Ali Özdemir', '', '0538 211 10 07', 5, 'occupied', 850],
      [8, 3, 'Emine Aksoy', 'Burak Doğan', '0539 211 10 08', 1, 'occupied', 850],
      [9, 3, 'İbrahim Kurt', '', '0530 211 10 09', 3, 'occupied', 850],
      [10, 4, 'Hatice Polat', 'Selin Öztürk', '0541 211 10 10', 2, 'occupied', 850],
      [11, 4, 'Osman Kılıç', '', '0542 211 10 11', 0, 'empty', 850],
      [12, 4, 'Murat Taş', '', '0543 211 10 12', 4, 'occupied', 850]
    ];

    const insertApt = db.prepare(`
      INSERT INTO apartments (apartment_no, floor, owner_name, tenant_name, phone, resident_count, status, monthly_fee)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const aptIds = {};
    for (const a of aptData) {
      const res = insertApt.run(...a);
      aptIds[a[0]] = Number(res.lastInsertRowid);
    }

    const residentsData = [
      [aptIds[1], 'Mehmet Kaya', 'owner', '0532 211 10 01', 'mehmet.kaya@ornek.com'],
      [aptIds[2], 'Can Yıldız', 'tenant', '0533 211 10 02', 'can.yildiz@ornek.com'],
      [aptIds[3], 'Hasan Çelik', 'owner', '0534 211 10 03', 'hasan.celik@ornek.com'],
      [aptIds[4], 'Elif Arslan', 'tenant', '0535 211 10 04', 'elif.arslan@ornek.com'],
      [aptIds[5], 'Mustafa Aydın', 'owner', '0536 211 10 05', 'mustafa.aydin@ornek.com'],
      [aptIds[7], 'Ali Özdemir', 'owner', '0538 211 10 07', 'ali.ozdemir@ornek.com'],
      [aptIds[8], 'Burak Doğan', 'tenant', '0539 211 10 08', 'burak.dogan@ornek.com'],
      [aptIds[9], 'İbrahim Kurt', 'owner', '0530 211 10 09', 'ibrahim.kurt@ornek.com'],
      [aptIds[10], 'Selin Öztürk', 'tenant', '0541 211 10 10', 'selin.ozturk@ornek.com'],
      [aptIds[12], 'Murat Taş', 'owner', '0543 211 10 12', 'murat.tas@ornek.com']
    ];

    const insertResident = db.prepare(`
      INSERT INTO residents (apartment_id, full_name, type, phone, email)
      VALUES (?, ?, ?, ?, ?)
    `);

    const residentIds = {};
    for (const r of residentsData) {
      const res = insertResident.run(...r);
      residentIds[r[0]] = Number(res.lastInsertRowid);
    }

    const adminHash = bcrypt.hashSync('admin123', 10);
    const residentHash = bcrypt.hashSync('123456', 10);

    const insertUser = db.prepare(`
      INSERT INTO users (username, password_hash, full_name, role, apartment_id, resident_id, language)
      VALUES (?, ?, ?, ?, ?, ?, 'tr')
    `);

    insertUser.run('admin', adminHash, 'Ahmet Yılmaz', 'admin', null, null);
    insertUser.run('daire1', residentHash, 'Mehmet Kaya', 'resident', aptIds[1], residentIds[aptIds[1]]);
    insertUser.run('daire2', residentHash, 'Can Yıldız', 'resident', aptIds[2], residentIds[aptIds[2]]);
    insertUser.run('daire3', residentHash, 'Hasan Çelik', 'resident', aptIds[3], residentIds[aptIds[3]]);

    const now = new Date();
    const m2Date = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const m1Date = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const m0Date = new Date(now.getFullYear(), now.getMonth(), 1);

    const months = [
      { ym: formatMonth(m2Date), year: m2Date.getFullYear(), month: m2Date.getMonth() + 1 },
      { ym: formatMonth(m1Date), year: m1Date.getFullYear(), month: m1Date.getMonth() + 1 },
      { ym: formatMonth(m0Date), year: m0Date.getFullYear(), month: m0Date.getMonth() + 1 }
    ];

    const insertDues = db.prepare(`
      INSERT INTO dues (apartment_id, month, amount, due_date, status, paid_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertPayment = db.prepare(`
      INSERT INTO payments (apartment_id, dues_id, amount, payment_date, payer_name, payment_type, description, receipt_no)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertIE = db.prepare(`
      INSERT INTO income_expenses (type, category, title, amount, transaction_date, description, payment_id, bill_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let receiptSeq = 1001;
    const occupiedApts = aptData.filter(a => a[7] === 'occupied' || a[6] === 'occupied');

    for (let mi = 0; mi < months.length; mi++) {
      const mInfo = months[mi];
      const dueDate = formatDateStr(mInfo.year, mInfo.month, 10);

      for (const a of occupiedApts) {
        const aptNo = a[0];
        const aptId = aptIds[aptNo];
        const payer = a[3] || a[2];
        const fee = a[7];

        let isPaid = true;
        if (mi === 1 && (aptNo === 8 || aptNo === 10)) isPaid = false;
        if (mi === 2 && aptNo > 5) isPaid = false;

        const paidDate = isPaid ? formatDateStr(mInfo.year, mInfo.month, Math.min(8 + (aptNo % 5), 25)) : null;
        const duesRes = insertDues.run(aptId, mInfo.ym, fee, dueDate, isPaid ? 'paid' : 'unpaid', paidDate);
        const duesId = Number(duesRes.lastInsertRowid);

        if (isPaid) {
          const receiptNo = `MKB-${mInfo.ym.replace('-', '')}-${receiptSeq++}`;
          const payDesc = `${mInfo.ym} Aidat Ödemesi - Daire ${aptNo}`;
          const payRes = insertPayment.run(aptId, duesId, fee, paidDate, payer, 'dues', payDesc, receiptNo);
          const payId = Number(payRes.lastInsertRowid);
          insertIE.run('income', 'dues', `Daire ${aptNo} Aidat (${mInfo.ym})`, fee, paidDate, payDesc, payId, null);
        }
      }
    }

    const extraPayDate = formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 18);
    const extraPayRes = insertPayment.run(
      aptIds[7],
      null,
      1000,
      extraPayDate,
      'Ali Özdemir',
      'extra',
      'Ortak alan boya katkı payı',
      `MKB-${months[1].ym.replace('-', '')}-${receiptSeq++}`
    );
    insertIE.run(
      'income',
      'extra_payment',
      'Daire 7 Ek Ödeme',
      1000,
      extraPayDate,
      'Ortak alan boya katkı payı',
      Number(extraPayRes.lastInsertRowid),
      null
    );

    const billsData = [
      ['Ortak Alan Elektrik Faturası', 'electricity', 1450, formatDateStr(m2Date.getFullYear(), m2Date.getMonth() + 1, 5), formatDateStr(m2Date.getFullYear(), m2Date.getMonth() + 1, 15), 'paid', 'Merdiven ve bahçe aydınlatma'],
      ['Apartman Su Faturası', 'water', 820, formatDateStr(m2Date.getFullYear(), m2Date.getMonth() + 1, 6), formatDateStr(m2Date.getFullYear(), m2Date.getMonth() + 1, 18), 'paid', 'Bahçe sulama ve temizlik suyu'],
      ['Asansör Aylık Bakım', 'elevator', 1600, formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 4), formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 14), 'paid', 'Periyodik asansör bakımı'],
      ['Apartman Temizlik Hizmeti', 'cleaning', 2200, formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 10), formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 20), 'paid', 'Haftalık merdiven ve giriş temizliği'],
      ['Kapıcı / Personel Maaşı', 'staff', 4500, formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 1), formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 5), 'paid', 'Aylık personel ücreti'],
      ['Doğalgaz Ortak Isınma', 'natural_gas', 2850, formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 3), formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 20), 'unpaid', 'Merkezi sistem doğalgaz faturası'],
      ['Ortak İnternet / Kamera', 'internet', 490, formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 5), formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 22), 'unpaid', 'Güvenlik kamerası internet hattı'],
      ['Bahçe Düzenleme Gideri', 'other', 950, formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 2), formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 12), 'paid', 'Mevsimlik çiçek ve budama']
    ];

    const insertBill = db.prepare(`
      INSERT INTO bills (title, category, amount, bill_date, due_date, status, description, document_path)
      VALUES (?, ?, ?, ?, ?, ?, ?, '')
    `);

    for (const b of billsData) {
      const bRes = insertBill.run(...b);
      const bId = Number(bRes.lastInsertRowid);
      if (b[5] === 'paid') {
        insertIE.run('expense', b[1], b[0], b[2], b[3], b[6], null, bId);
      }
    }

    insertIE.run(
      'expense',
      'maintenance',
      'Giriş Kapısı Otomatik Kilit Onarımı',
      680,
      formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 4),
      'Bina giriş kapısı hidrolik ve kilit değişimi',
      null,
      null
    );

    const insertAnn = db.prepare(`
      INSERT INTO announcements (title, content, announcement_date, created_by)
      VALUES (?, ?, ?, ?)
    `);

    insertAnn.run(
      'Asansör Bakım Duyurusu',
      'Bu ayın periyodik asansör bakımı Cumartesi günü saat 10:00-12:00 arasında yapılacaktır. Kısa süreli kesinti için anlayışınıza teşekkür ederiz.',
      formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 2),
      'Ahmet Yılmaz'
    );
    insertAnn.run(
      'Aidat Ödeme Hatırlatması',
      'Aylık aidat ödemelerinin her ayın 10. gününe kadar yapılması rica olunur.',
      formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 1),
      'Ahmet Yılmaz'
    );
    insertAnn.run(
      'Çatı ve Yağmur Olukları Temizliği',
      'Kış öncesi çatı oluklarının temizliği tamamlanmıştır.',
      formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 22),
      'Ahmet Yılmaz'
    );

    const insertComp = db.prepare(`
      INSERT INTO complaints (apartment_id, user_id, title, description, status, admin_reply, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const user1 = db.prepare("SELECT id FROM users WHERE username = 'daire1'").get();
    const user2 = db.prepare("SELECT id FROM users WHERE username = 'daire2'").get();
    const user3 = db.prepare("SELECT id FROM users WHERE username = 'daire3'").get();

    insertComp.run(
      aptIds[1],
      user1.id,
      'Garaj Aydınlatma Lambası Yanmıyor',
      'Otopark girişindeki sensörlü lamba iki gündür çalışmıyor.',
      'pending',
      '',
      formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 5),
      formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 5)
    );
    insertComp.run(
      aptIds[2],
      user2.id,
      '2. Kat Merdiven Korkuluğu Gevşemiş',
      '2. kat çıkışındaki korkuluk vidaları gevşemiş, kontrol edilmesini rica ederim.',
      'in_progress',
      'Ustaya bilgi verildi, bu hafta içinde sabitlenecektir.',
      formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 3),
      formatDateStr(m0Date.getFullYear(), m0Date.getMonth() + 1, 4)
    );
    insertComp.run(
      aptIds[3],
      user3.id,
      'Diafon Ses Problemi',
      'Daire 3 diafonundan dış kapı sesi çok az geliyor.',
      'resolved',
      'Teknik servis tarafından mikrofon ayarı yapıldı.',
      formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 19),
      formatDateStr(m1Date.getFullYear(), m1Date.getMonth() + 1, 21)
    );

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

function seedExtraModules() {
  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth() + 1;
  const prevDate = new Date(curY, now.getMonth() - 1, 1);
  const nextDate = new Date(curY, now.getMonth(), Math.min(now.getDate() + 5, 28));

  const maintCount = db.prepare('SELECT COUNT(*) AS cnt FROM maintenance_tasks').get().cnt;
  if (maintCount === 0) {
    const insMaint = db.prepare(`
      INSERT INTO maintenance_tasks (title, area, priority, status, reported_by, assigned_to, estimated_cost, scheduled_date, completed_date, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insMaint.run(
      'Asansör Halat ve Fren Periyodik Bakımı',
      'elevator',
      'high',
      'completed',
      'Ahmet Yılmaz (Yönetici)',
      'Anadolu Asansör Servisi',
      1600,
      formatDateStr(prevDate.getFullYear(), prevDate.getMonth() + 1, 14),
      formatDateStr(prevDate.getFullYear(), prevDate.getMonth() + 1, 14),
      'Aylık yasal bakım ve güvenlik etiketi kontrolü tamamlandı.',
      formatDateStr(prevDate.getFullYear(), prevDate.getMonth() + 1, 10)
    );
    insMaint.run(
      '3. Kat Merdiven Sensörlü Lamba Arızası',
      'electrical',
      'medium',
      'in_progress',
      'Daire 7 - Ali Özdemir',
      'Yılmaz Elektrik',
      350,
      formatDateStr(curY, curM, 6),
      '',
      'Sensör modülü sipariş edildi, değişim bekleniyor.',
      formatDateStr(curY, curM, 4)
    );
    insMaint.run(
      'Hidrofor Basınç Tankı Kontrolü',
      'plumbing',
      'high',
      'scheduled',
      'Ahmet Yılmaz (Yönetici)',
      'Başkent Tesisat',
      900,
      formatDateStr(nextDate.getFullYear(), nextDate.getMonth() + 1, nextDate.getDate()),
      '',
      'Basınç düşümü nedeniyle membran ve vana kontrolü planlandı.',
      formatDateStr(curY, curM, 3)
    );
    insMaint.run(
      'Çatı Yağmur Oluğu Bağlantı Kontrolü',
      'roof',
      'low',
      'reported',
      'Daire 10 - Selin Öztürk',
      '',
      0,
      '',
      '',
      'Sağanak yağışta arka cephe oluğundan hafif damlama görülüyor.',
      formatDateStr(curY, curM, 5)
    );
  }

  const parkLogsCount = db.prepare('SELECT COUNT(*) AS cnt FROM parking_logs').get().cnt;
  if (parkLogsCount === 0) {
    db.exec('DELETE FROM parking_spots;');
    const apts = db.prepare('SELECT id, apartment_no, status FROM apartments ORDER BY apartment_no ASC').all();
    const getAptId = no => {
      const a = apts.find(x => x.apartment_no === no);
      return a ? a.id : null;
    };

    const insPark = db.prepare(`
      INSERT INTO parking_spots (spot_code, apartment_id, vehicle_plate, vehicle_model, spot_type, status, floor, is_overdue, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const groundSpots = [
      ['S1', getAptId(1), '06 CAT 101', 'Renault Megane', 'resident', 'occupied', 'ground', 0, 'Daire 1'],
      ['S2', null, '', '', 'guest', 'available', 'ground', 0, 'Misafir'],
      ['S3', null, '', '', 'guest', 'available', 'ground', 0, 'Misafir'],
      ['S4', null, '', '', 'disabled', 'available', 'ground', 0, 'Engelli park alanı'],
      ['S5', getAptId(2), '06 ANK 202', 'Toyota Corolla', 'resident', 'occupied', 'ground', 0, 'Daire 2'],
      ['S6', getAptId(3), '06 BJK 303', 'VW Passat', 'resident', 'occupied', 'ground', 0, 'Daire 3'],
      ['S7', getAptId(4), '06 ELI 404', 'Hyundai i20', 'resident', 'occupied', 'ground', 0, 'Daire 4'],
      ['S8', null, '', '', 'guest', 'available', 'ground', 0, 'Misafir'],
      ['R1', getAptId(5), '06 MST 505', 'Fiat Egea', 'resident', 'occupied', 'ground', 0, 'Daire 5'],
      ['R2', getAptId(7), '06 OZD 707', 'Honda Civic', 'resident', 'occupied', 'ground', 0, 'Daire 7'],
      ['R3', null, '', '', 'resident', 'available', 'ground', 0, 'Boş daire alanı'],
      ['R4', getAptId(8), '06 BRK 808', 'Ford Focus', 'guest', 'occupied', 'ground', 1, 'Misafir süre aşımı'],
      ['R5', null, '', '', 'resident', 'available', 'ground', 0, 'Müsait'],
      ['R6', null, '', '', 'resident', 'available', 'ground', 0, 'Müsait'],
      ['R7', getAptId(9), '06 IBR 909', 'Peugeot 3008', 'resident', 'occupied', 'ground', 0, 'Daire 9'],
      ['R8', null, '', '', 'resident', 'available', 'ground', 0, 'Müsait'],
      ['R9', null, '34 KNM 412', 'BMW 320i', 'guest', 'occupied', 'ground', 1, 'Misafir süre aşımı'],
      ['R10', getAptId(10), '06 SLN 101', 'Opel Corsa', 'resident', 'occupied', 'ground', 0, 'Daire 10'],
      ['B1', getAptId(12), '06 MRT 121', 'Skoda Octavia', 'resident', 'occupied', 'b1', 0, 'Daire 12'],
      ['B2', null, '', '', 'resident', 'available', 'b1', 0, 'Müsait'],
      ['B3', null, '', '', 'resident', 'available', 'b1', 0, 'Müsait'],
      ['B4', null, '06 YDK 445', 'Dacia Duster', 'resident', 'occupied', 'b1', 0, 'İkinci araç'],
      ['B5', null, '', '', 'guest', 'available', 'b1', 0, 'Misafir'],
      ['B6', null, '', '', 'disabled', 'available', 'b1', 0, 'Engelli park alanı']
    ];

    const spotIds = {};
    for (const s of groundSpots) {
      const r = insPark.run(...s);
      spotIds[s[0]] = Number(r.lastInsertRowid);
    }

    const today = formatDateStr(curY, curM, now.getDate());
    const insLog = db.prepare(`
      INSERT INTO parking_logs (spot_id, spot_code, floor, action, vehicle_plate, apartment_no, log_time)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const sampleLogs = [
      [spotIds['S1'], 'S1', 'ground', 'IN', '06 CAT 101', 1, `${today} 08:45`],
      [spotIds['S5'], 'S5', 'ground', 'IN', '06 ANK 202', 2, `${today} 09:15`],
      [spotIds['R3'], 'R3', 'ground', 'OUT', '06 KOC 606', 6, `${today} 10:20`],
      [spotIds['S6'], 'S6', 'ground', 'IN', '06 BJK 303', 3, `${today} 11:05`],
      [spotIds['R4'], 'R4', 'ground', 'IN', '06 BRK 808', 8, `${today} 12:30`],
      [spotIds['R5'], 'R5', 'ground', 'OUT', '06 KRT 515', null, `${today} 14:10`],
      [spotIds['R10'], 'R10', 'ground', 'IN', '06 SLN 101', 10, `${today} 15:25`],
      [spotIds['B1'], 'B1', 'b1', 'IN', '06 MRT 121', 12, `${today} 16:05`]
    ];
    for (const l of sampleLogs) {
      insLog.run(...l);
    }
  }

  const meetCount = db.prepare('SELECT COUNT(*) AS cnt FROM meetings').get().cnt;
  if (meetCount === 0) {
    const insMeet = db.prepare(`
      INSERT INTO meetings (title, meeting_date, meeting_time, location, agenda, decision_notes, status, poll_question, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const m1 = insMeet.run(
      'Olağan Apartman Genel Kurulu',
      formatDateStr(nextDate.getFullYear(), nextDate.getMonth() + 1, nextDate.getDate()),
      '19:30',
      'Apartman Toplantı Salonu (Zemin Kat)',
      '1. Ortak alan güneş enerjili aydınlatma teklifi\n2. Kış dönemi doğalgaz bütçe planlaması\n3. Otopark giriş bariyeri kumanda yenilemesi',
      '',
      'voting_open',
      'Binamızın bahçe ve giriş aydınlatması için güneş enerjili LED sistem kurulsun mu?',
      'Ahmet Yılmaz'
    );

    const m2 = insMeet.run(
      'Kış Hazırlıkları ve Kazan Bakımı Toplantısı',
      formatDateStr(prevDate.getFullYear(), prevDate.getMonth() + 1, 20),
      '20:00',
      'Apartman Toplantı Salonu (Zemin Kat)',
      '1. Merkezi kazan yıllık bakım firması seçimi\n2. Çatı ve yağmur olukları temizliği',
      'Oy çokluğu ile mevcut yetkili servisle yıllık bakım sözleşmesinin yenilenmesine karar verilmiştir.',
      'completed',
      'Merkezi ısınma kazan bakım anlaşması mevcut yetkili servis ile yenilensin mi?',
      'Ahmet Yılmaz'
    );

    const m1Id = Number(m1.lastInsertRowid);
    const m2Id = Number(m2.lastInsertRowid);
    const apts = db.prepare('SELECT id, apartment_no FROM apartments ORDER BY apartment_no ASC').all();
    const adminUser = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    const insVote = db.prepare(`
      INSERT INTO meeting_votes (meeting_id, apartment_id, user_id, vote, voted_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    const voteDate1 = formatDateStr(curY, curM, 5);
    const voteDate2 = formatDateStr(prevDate.getFullYear(), prevDate.getMonth() + 1, 20);
    if (adminUser) {
      const m1Voters = [[2, 'yes'], [3, 'yes'], [5, 'no'], [7, 'yes'], [9, 'abstain']];
      for (const [aptNo, v] of m1Voters) {
        const a = apts.find(x => x.apartment_no === aptNo);
        if (a) insVote.run(m1Id, a.id, adminUser.id, v, voteDate1);
      }
      const m2Voters = [[1, 'yes'], [2, 'yes'], [3, 'yes'], [4, 'yes'], [5, 'no'], [7, 'yes'], [8, 'abstain']];
      for (const [aptNo, v] of m2Voters) {
        const a = apts.find(x => x.apartment_no === aptNo);
        if (a) insVote.run(m2Id, a.id, adminUser.id, v, voteDate2);
      }
    }
  }
}

module.exports = { db, initDb };
