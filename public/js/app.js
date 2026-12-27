const LANGS = {
  tr: window.LANG_TR,
  en: window.LANG_EN
};

const state = {
  user: null,
  settings: null,
  lang: localStorage.getItem('lang') || 'tr',
  page: 'dashboard',
  duesFilter: 'all',
  duesMonth: 'all',
  reportType: 'dues',
  reportPeriod: 'monthly',
  reportMonth: new Date().toISOString().slice(0, 7),
  reportYear: String(new Date().getFullYear()),
  apartmentsCache: [],
  parkFloor: 'ground',
  parkZone: 'all',
  parkZoom: '1'
};

const ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>',
  apartments: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1"/></svg>',
  residents: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  dues: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
  bills: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
  finance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>',
  payments: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  announcements: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 8.5V15.5M18 4v16l-8-4H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h5l8-4z"/></svg>',
  complaints: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  maintenance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  parking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',
  meetings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-6"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>'
};

const MENU_ITEMS = [
  { id: 'dashboard', key: 'menu_dashboard', roles: ['admin', 'resident'] },
  { id: 'apartments', key: 'menu_apartments', roles: ['admin'] },
  { id: 'residents', key: 'menu_residents', roles: ['admin'] },
  { id: 'dues', key: 'menu_dues', roles: ['admin', 'resident'] },
  { id: 'bills', key: 'menu_bills', roles: ['admin'] },
  { id: 'finance', key: 'menu_finance', roles: ['admin'] },
  { id: 'payments', key: 'menu_payments', roles: ['admin', 'resident'] },
  { id: 'announcements', key: 'menu_announcements', roles: ['admin', 'resident'] },
  { id: 'complaints', key: 'menu_complaints', roles: ['admin', 'resident'] },
  { id: 'maintenance', key: 'menu_maintenance', roles: ['admin', 'resident'] },
  { id: 'parking', key: 'menu_parking', roles: ['admin', 'resident'] },
  { id: 'meetings', key: 'menu_meetings', roles: ['admin', 'resident'] },
  { id: 'reports', key: 'menu_reports', roles: ['admin'] },
  { id: 'settings', key: 'menu_settings', roles: ['admin', 'resident'] },
  { id: 'logout', key: 'menu_logout', roles: ['admin', 'resident'] }
];

function t(key, params = {}) {
  const dict = LANGS[state.lang] || LANGS.tr;
  let text = dict[key] || key;
  for (const [k, v] of Object.entries(params)) {
    text = text.replace(`{${k}}`, v);
  }
  return text;
}

function esc(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(amount) {
  const num = Number(amount || 0);
  if (state.lang === 'en') {
    return `${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num)} TRY`;
  }
  return `${new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num)} TL`;
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return esc(dateStr);
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (isNaN(d.getTime())) return esc(dateStr);
  return d.toLocaleDateString(state.lang === 'en' ? 'en-US' : 'tr-TR');
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

async function api(url, options = {}) {
  const config = { ...options };
  if (config.body && !(config.body instanceof FormData)) {
    config.headers = { 'Content-Type': 'application/json', ...(config.headers || {}) };
    config.body = JSON.stringify(config.body);
  }
  const res = await fetch(url, config);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && state.user) {
      state.user = null;
      renderAuthView();
    }
    const msg = data.errorKey ? t(data.errorKey) : t('err_server');
    throw new Error(msg);
  }
  return data;
}

function applyStaticTranslations() {
  document.documentElement.lang = state.lang;
  document.title = t('app_title');
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
}

async function setLanguage(lang, persistOnServer = true) {
  if (lang !== 'tr' && lang !== 'en') return;
  state.lang = lang;
  localStorage.setItem('lang', lang);
  applyStaticTranslations();

  if (state.user && persistOnServer) {
    try {
      await api('/api/auth/language', { method: 'PUT', body: { language: lang } });
      state.user.language = lang;
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (state.user) {
    renderShellInfo();
    renderSidebar();
    loadNotifications();
    renderPage();
  }
}

function renderAuthView() {
  const loginView = document.getElementById('loginView');
  const appView = document.getElementById('appView');
  if (state.user) {
    loginView.classList.add('hidden');
    appView.classList.remove('hidden');
  } else {
    appView.classList.add('hidden');
    loginView.classList.remove('hidden');
  }
}

function renderShellInfo() {
  if (!state.user) return;
  document.getElementById('sidebarAptName').textContent = state.settings ? state.settings.apartment_name : t('app_title');
  const roleLabel = state.user.role === 'admin' ? t('role_admin') : t('role_resident');
  document.getElementById('sidebarUserRole').textContent = roleLabel;
  document.getElementById('topUserName').textContent = state.user.full_name;
  document.getElementById('topUserRole').textContent = roleLabel;
  document.getElementById('userAvatar').textContent = (state.user.full_name || 'U').charAt(0).toUpperCase();
}

function renderSidebar() {
  const nav = document.getElementById('sidebarNav');
  if (!state.user) return;
  const items = MENU_ITEMS.filter(m => m.roles.includes(state.user.role));
  nav.innerHTML = items.map(item => `
    <button type="button" class="nav-item ${item.id === state.page ? 'active' : ''} ${item.id === 'logout' ? 'logout-item' : ''}" data-page="${item.id}">
      ${ICONS[item.id]}
      <span>${esc(t(item.key))}</span>
    </button>
  `).join('');

  nav.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.page;
      closeMobileSidebar();
      if (target === 'logout') {
        handleLogout();
      } else {
        navigateTo(target);
      }
    });
  });

  const currentMenu = MENU_ITEMS.find(m => m.id === state.page);
  document.getElementById('pageTitle').textContent = currentMenu ? t(currentMenu.key) : t('menu_dashboard');
}

function navigateTo(page) {
  const allowed = MENU_ITEMS.filter(m => m.roles.includes(state.user.role)).map(m => m.id);
  if (!allowed.includes(page)) {
    page = 'dashboard';
  }
  state.page = page;
  renderSidebar();
  renderPage();
}

function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('open');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
}

function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
  document.getElementById('modalBody').innerHTML = '';
}

async function loadNotifications() {
  if (!state.user) return;
  try {
    const items = await api('/api/notifications');
    const badge = document.getElementById('notifBadge');
    const list = document.getElementById('notifList');

    if (items.length > 0) {
      badge.textContent = items.length;
      badge.classList.remove('hidden');
      list.innerHTML = items.map(n => `
        <div class="notif-item" data-page="${n.page}">
          <span class="notif-dot ${n.type}"></span>
          <span>${esc(t(n.key, { count: n.count }))}</span>
        </div>
      `).join('');
      list.querySelectorAll('.notif-item').forEach(el => {
        el.addEventListener('click', () => {
          document.getElementById('notifDropdown').classList.add('hidden');
          navigateTo(el.dataset.page);
        });
      });
    } else {
      badge.classList.add('hidden');
      list.innerHTML = `<div class="notif-item">${esc(t('no_notifications'))}</div>`;
    }
  } catch (err) {
  }
}

async function handleLogout() {
  try {
    await api('/api/auth/logout', { method: 'POST' });
  } catch (err) {
  }
  state.user = null;
  state.page = 'dashboard';
  renderAuthView();
}

function translateCategory(cat) {
  const key = `cat_${cat}`;
  const val = t(key);
  return val === key ? cat : val;
}

function translatePaymentType(type) {
  return t(`ptype_${type}`);
}

function translateComplaintStatus(status) {
  const map = {
    pending: `<span class="badge badge-warning">${esc(t('status_pending'))}</span>`,
    in_progress: `<span class="badge badge-info">${esc(t('status_in_progress'))}</span>`,
    resolved: `<span class="badge badge-success">${esc(t('status_resolved'))}</span>`
  };
  return map[status] || esc(status);
}

async function renderPage() {
  const main = document.getElementById('mainContent');
  main.innerHTML = '';

  try {
    if (state.page === 'dashboard') await renderDashboard(main);
    else if (state.page === 'apartments') await renderApartments(main);
    else if (state.page === 'residents') await renderResidents(main);
    else if (state.page === 'dues') await renderDues(main);
    else if (state.page === 'bills') await renderBills(main);
    else if (state.page === 'finance') await renderFinance(main);
    else if (state.page === 'payments') await renderPayments(main);
    else if (state.page === 'announcements') await renderAnnouncements(main);
    else if (state.page === 'complaints') await renderComplaints(main);
    else if (state.page === 'maintenance') await renderMaintenance(main);
    else if (state.page === 'parking') await renderParking(main);
    else if (state.page === 'meetings') await renderMeetings(main);
    else if (state.page === 'reports') await renderReports(main);
    else if (state.page === 'settings') await renderSettings(main);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function renderDashboard(container) {
  const data = await api('/api/dashboard');

  if (data.role === 'admin') {
    const s = data.stats;
    const maxVal = Math.max(1, ...data.monthlyChart.flatMap(m => [m.income, m.expense]));

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">${esc(t('kpi_total_apartments'))}</div><div class="kpi-value">${s.totalApartments}</div></div>
        <div class="kpi-card green"><div class="kpi-label">${esc(t('kpi_occupied_apartments'))}</div><div class="kpi-value">${s.occupiedApartments}</div></div>
        <div class="kpi-card amber"><div class="kpi-label">${esc(t('kpi_empty_apartments'))}</div><div class="kpi-value">${s.emptyApartments}</div></div>
        <div class="kpi-card green"><div class="kpi-label">${esc(t('kpi_month_dues'))}</div><div class="kpi-value">${esc(formatMoney(s.monthDuesCollected))}</div></div>
        <div class="kpi-card amber"><div class="kpi-label">${esc(t('kpi_pending_dues'))}</div><div class="kpi-value">${esc(formatMoney(s.pendingDuesTotal))}</div></div>
        <div class="kpi-card red"><div class="kpi-label">${esc(t('kpi_total_expenses'))}</div><div class="kpi-value">${esc(formatMoney(s.totalExpenses))}</div></div>
        <div class="kpi-card"><div class="kpi-label">${esc(t('kpi_cash_balance'))}</div><div class="kpi-value">${esc(formatMoney(s.cashBalance))}</div></div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">${esc(t('chart_monthly_finance'))}</div></div>
        <div class="card-body">
          <div class="chart-box">
            ${data.monthlyChart.map(m => {
              const incH = Math.round((m.income / maxVal) * 155);
              const expH = Math.round((m.expense / maxVal) * 155);
              return `
                <div class="chart-col">
                  <div class="chart-bars">
                    <div class="chart-bar income" style="height:${incH}px" title="${esc(t('income'))}: ${esc(formatMoney(m.income))}"></div>
                    <div class="chart-bar expense" style="height:${expH}px" title="${esc(t('expense'))}: ${esc(formatMoney(m.expense))}"></div>
                  </div>
                  <div class="chart-label">${esc(m.month)}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="chart-legend">
            <div class="legend-item"><span class="legend-box income"></span><span>${esc(t('income'))}</span></div>
            <div class="legend-item"><span class="legend-box expense"></span><span>${esc(t('expense'))}</span></div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><div class="card-title">${esc(t('recent_payments'))}</div></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>${esc(t('apartment'))}</th><th>${esc(t('payer_name'))}</th><th>${esc(t('amount'))}</th><th>${esc(t('payment_date'))}</th></tr></thead>
              <tbody>
                ${data.recentPayments.length ? data.recentPayments.map(p => `
                  <tr>
                    <td>${esc(t('apartment'))} ${p.apartment_no}</td>
                    <td>${esc(p.payer_name)}</td>
                    <td>${esc(formatMoney(p.amount))}</td>
                    <td>${esc(formatDate(p.payment_date))}</td>
                  </tr>
                `).join('') : `<tr><td colspan="4">${esc(t('no_data'))}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">${esc(t('recent_bills'))}</div></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>${esc(t('bill_title'))}</th><th>${esc(t('amount'))}</th><th>${esc(t('status'))}</th><th>${esc(t('due_date'))}</th></tr></thead>
              <tbody>
                ${data.recentBills.length ? data.recentBills.map(b => `
                  <tr>
                    <td>${esc(b.title)}</td>
                    <td>${esc(formatMoney(b.amount))}</td>
                    <td><span class="badge ${b.status === 'paid' ? 'badge-success' : 'badge-danger'}">${esc(t(b.status === 'paid' ? 'status_paid' : 'status_unpaid'))}</span></td>
                    <td>${esc(formatDate(b.due_date))}</td>
                  </tr>
                `).join('') : `<tr><td colspan="4">${esc(t('no_data'))}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">${esc(t('pending_payments'))}</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t('apartment'))}</th><th>${esc(t('month'))}</th><th>${esc(t('amount'))}</th><th>${esc(t('due_date'))}</th><th>${esc(t('status'))}</th></tr></thead>
            <tbody>
              ${data.pendingPayments.length ? data.pendingPayments.map(d => `
                <tr>
                  <td>${esc(t('apartment'))} ${d.apartment_no} (${esc(d.tenant_name || d.owner_name)})</td>
                  <td>${esc(d.month)}</td>
                  <td>${esc(formatMoney(d.amount))}</td>
                  <td>${esc(formatDate(d.due_date))}</td>
                  <td><span class="badge ${d.is_overdue ? 'badge-danger' : 'badge-warning'}">${esc(t(d.is_overdue ? 'status_overdue' : 'status_unpaid'))}</span></td>
                </tr>
              `).join('') : `<tr><td colspan="5">${esc(t('no_data'))}</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
    return;
  }

  const apt = data.apartment;
  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">${esc(t('kpi_my_apartment'))}</div><div class="kpi-value">${apt ? `${esc(t('apartment'))} ${apt.apartment_no}` : '-'}</div></div>
      <div class="kpi-card amber"><div class="kpi-label">${esc(t('kpi_my_unpaid'))}</div><div class="kpi-value">${esc(formatMoney(data.unpaidDuesTotal))}</div></div>
      <div class="kpi-card red"><div class="kpi-label">${esc(t('kpi_my_overdue'))}</div><div class="kpi-value">${data.overdueCount}</div></div>
      <div class="kpi-card green"><div class="kpi-label">${esc(t('monthly_fee'))}</div><div class="kpi-value">${apt ? esc(formatMoney(apt.monthly_fee)) : '-'}</div></div>
    </div>

    ${apt ? `
      <div class="card">
        <div class="card-header"><div class="card-title">${esc(t('kpi_my_apartment'))}</div></div>
        <div class="card-body">
          <div class="form-grid">
            <div><strong>${esc(t('apartment_no'))}:</strong> ${apt.apartment_no}</div>
            <div><strong>${esc(t('floor'))}:</strong> ${apt.floor}</div>
            <div><strong>${esc(t('owner_name'))}:</strong> ${esc(apt.owner_name)}</div>
            <div><strong>${esc(t('tenant_name'))}:</strong> ${esc(apt.tenant_name || '-')}</div>
            <div><strong>${esc(t('phone'))}:</strong> ${esc(apt.phone || '-')}</div>
            <div><strong>${esc(t('resident_count'))}:</strong> ${apt.resident_count}</div>
          </div>
        </div>
      </div>
    ` : ''}

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">${esc(t('my_dues'))}</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>${esc(t('month'))}</th><th>${esc(t('amount'))}</th><th>${esc(t('due_date'))}</th><th>${esc(t('status'))}</th><th>${esc(t('actions'))}</th></tr></thead>
            <tbody>
              ${data.myDues.length ? data.myDues.map(d => {
                const badgeClass = d.status === 'paid' ? 'badge-success' : (d.is_overdue ? 'badge-danger' : 'badge-warning');
                const badgeText = d.status === 'paid' ? t('status_paid') : (d.is_overdue ? t('status_overdue') : t('status_unpaid'));
                return `
                  <tr>
                    <td>${esc(d.month)}</td>
                    <td>${esc(formatMoney(d.amount))}</td>
                    <td>${esc(formatDate(d.due_date))}</td>
                    <td><span class="badge ${badgeClass}">${esc(badgeText)}</span></td>
                    <td>${d.status === 'unpaid' ? `<button type="button" class="btn btn-primary btn-sm btn-dash-pos" data-id="${d.id}">${esc(t('pay_online'))}</button>` : '-'}</td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="5">${esc(t('no_data'))}</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">${esc(t('recent_announcements'))}</div></div>
        <div class="card-body">
          ${data.recentAnnouncements.length ? data.recentAnnouncements.map(a => `
            <div class="announcement-item">
              <div class="announcement-top">
                <div class="announcement-title">${esc(a.title)}</div>
                <div class="announcement-meta">${esc(formatDate(a.announcement_date))}</div>
              </div>
              <div>${esc(a.content)}</div>
            </div>
          `).join('') : `<div>${esc(t('no_data'))}</div>`}
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('.btn-dash-pos').forEach(btn => {
    const due = data.myDues.find(d => d.id === Number(btn.dataset.id));
    if (due) {
      btn.addEventListener('click', () => openPosModal({ ...due, apartment_no: apt ? apt.apartment_no : '' }, () => renderDashboard(container)));
    }
  });
}

async function renderApartments(container) {
  const rows = await api('/api/apartments');
  state.apartmentsCache = rows;

  container.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-group"></div>
      <button type="button" id="btnAddApt" class="btn btn-primary">+ ${esc(t('add_apartment'))}</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('apartment_no'))}</th>
              <th>${esc(t('floor'))}</th>
              <th>${esc(t('owner_name'))}</th>
              <th>${esc(t('tenant_name'))}</th>
              <th>${esc(t('phone'))}</th>
              <th>${esc(t('resident_count'))}</th>
              <th>${esc(t('status'))}</th>
              <th>${esc(t('monthly_fee'))}</th>
              <th>${esc(t('actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(a => `
              <tr>
                <td><strong>${a.apartment_no}</strong></td>
                <td>${a.floor}</td>
                <td>${esc(a.owner_name)}</td>
                <td>${esc(a.tenant_name || '-')}</td>
                <td>${esc(a.phone || '-')}</td>
                <td>${a.resident_count}</td>
                <td><span class="badge ${a.status === 'occupied' ? 'badge-success' : 'badge-neutral'}">${esc(t(a.status === 'occupied' ? 'status_occupied' : 'status_empty'))}</span></td>
                <td>${esc(formatMoney(a.monthly_fee))}</td>
                <td>
                  <button type="button" class="btn btn-secondary btn-sm btn-hist" data-id="${a.id}" data-no="${a.apartment_no}">${esc(t('payment_history'))}</button>
                  <button type="button" class="btn btn-primary btn-sm btn-edit" data-id="${a.id}">${esc(t('edit'))}</button>
                  <button type="button" class="btn btn-danger btn-sm btn-del" data-id="${a.id}">${esc(t('delete'))}</button>
                </td>
              </tr>
            `).join('') : `<tr><td colspan="9">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btnAddApt').addEventListener('click', () => openApartmentModal());

  container.querySelectorAll('.btn-hist').forEach(btn => {
    btn.addEventListener('click', () => openApartmentHistoryModal(btn.dataset.id, btn.dataset.no));
  });
  container.querySelectorAll('.btn-edit').forEach(btn => {
    const apt = rows.find(r => r.id === Number(btn.dataset.id));
    btn.addEventListener('click', () => openApartmentModal(apt));
  });
  container.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm(t('confirm_delete'))) return;
      try {
        const res = await api(`/api/apartments/${btn.dataset.id}`, { method: 'DELETE' });
        showToast(t(res.messageKey));
        renderApartments(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

async function openApartmentHistoryModal(aptId, aptNo) {
  try {
    const payments = await api(`/api/apartments/${aptId}/payments`);
    openModal(`${t('payment_history')} - ${t('apartment')} ${aptNo}`, `
      <div class="table-wrap">
        <table>
          <thead><tr><th>${esc(t('payment_date'))}</th><th>${esc(t('payer_name'))}</th><th>${esc(t('payment_type'))}</th><th>${esc(t('amount'))}</th><th>${esc(t('receipt_no'))}</th></tr></thead>
          <tbody>
            ${payments.length ? payments.map(p => `
              <tr>
                <td>${esc(formatDate(p.payment_date))}</td>
                <td>${esc(p.payer_name)}</td>
                <td>${esc(translatePaymentType(p.payment_type))}</td>
                <td>${esc(formatMoney(p.amount))}</td>
                <td>${esc(p.receipt_no)}</td>
              </tr>
            `).join('') : `<tr><td colspan="5">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
      <div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('close'))}</button></div>
    `);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function openApartmentModal(apt = null) {
  const defaultFee = state.settings ? state.settings.default_fee : 750;
  openModal(apt ? t('edit_apartment') : t('add_apartment'), `
    <form id="aptForm">
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('apartment_no'))}</label>
          <input type="number" name="apartment_no" required min="1" value="${apt ? apt.apartment_no : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('floor'))}</label>
          <input type="number" name="floor" required value="${apt ? apt.floor : 1}">
        </div>
        <div class="form-group">
          <label>${esc(t('owner_name'))}</label>
          <input type="text" name="owner_name" required value="${apt ? esc(apt.owner_name) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('tenant_name'))}</label>
          <input type="text" name="tenant_name" value="${apt ? esc(apt.tenant_name) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('phone'))}</label>
          <input type="text" name="phone" value="${apt ? esc(apt.phone) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('resident_count'))}</label>
          <input type="number" name="resident_count" min="0" value="${apt ? apt.resident_count : 1}">
        </div>
        <div class="form-group">
          <label>${esc(t('status'))}</label>
          <select name="status">
            <option value="occupied" ${!apt || apt.status === 'occupied' ? 'selected' : ''}>${esc(t('status_occupied'))}</option>
            <option value="empty" ${apt && apt.status === 'empty' ? 'selected' : ''}>${esc(t('status_empty'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('monthly_fee'))}</label>
          <input type="number" name="monthly_fee" required min="1" step="0.01" value="${apt ? apt.monthly_fee : defaultFee}">
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('aptForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());
    try {
      const res = apt
        ? await api(`/api/apartments/${apt.id}`, { method: 'PUT', body })
        : await api('/api/apartments', { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderResidents(container) {
  const [rows, apartments] = await Promise.all([api('/api/residents'), api('/api/apartments')]);
  state.apartmentsCache = apartments;

  container.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-group"></div>
      <button type="button" id="btnAddRes" class="btn btn-primary">+ ${esc(t('add_resident'))}</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('apartment'))}</th>
              <th>${esc(t('full_name'))}</th>
              <th>${esc(t('resident_type'))}</th>
              <th>${esc(t('phone'))}</th>
              <th>${esc(t('email'))}</th>
              <th>${esc(t('user_account'))}</th>
              <th>${esc(t('actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(r => `
              <tr>
                <td>${esc(t('apartment'))} ${r.apartment_no}</td>
                <td><strong>${esc(r.full_name)}</strong></td>
                <td><span class="badge ${r.type === 'owner' ? 'badge-info' : 'badge-neutral'}">${esc(t(r.type === 'owner' ? 'type_owner' : 'type_tenant'))}</span></td>
                <td>${esc(r.phone || '-')}</td>
                <td>${esc(r.email || '-')}</td>
                <td>
                  ${r.username
                    ? `<span class="badge badge-success">${esc(r.username)}</span>`
                    : `<button type="button" class="btn btn-secondary btn-sm btn-acc" data-id="${r.id}" data-name="${esc(r.full_name)}">${esc(t('create_account_btn'))}</button>`}
                </td>
                <td>
                  <button type="button" class="btn btn-primary btn-sm btn-edit" data-id="${r.id}">${esc(t('edit'))}</button>
                  <button type="button" class="btn btn-danger btn-sm btn-del" data-id="${r.id}">${esc(t('delete'))}</button>
                </td>
              </tr>
            `).join('') : `<tr><td colspan="7">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btnAddRes').addEventListener('click', () => openResidentModal(null, apartments));

  container.querySelectorAll('.btn-acc').forEach(btn => {
    btn.addEventListener('click', () => openCreateAccountModal(btn.dataset.id, btn.dataset.name));
  });
  container.querySelectorAll('.btn-edit').forEach(btn => {
    const res = rows.find(r => r.id === Number(btn.dataset.id));
    btn.addEventListener('click', () => openResidentModal(res, apartments));
  });
  container.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm(t('confirm_delete'))) return;
      try {
        const res = await api(`/api/residents/${btn.dataset.id}`, { method: 'DELETE' });
        showToast(t(res.messageKey));
        renderResidents(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function openResidentModal(res = null, apartments = []) {
  openModal(res ? t('edit_resident') : t('add_resident'), `
    <form id="resForm">
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('apartment'))}</label>
          <select name="apartment_id" required>
            ${apartments.map(a => `<option value="${a.id}" ${res && res.apartment_id === a.id ? 'selected' : ''}>${esc(t('apartment'))} ${a.apartment_no}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('full_name'))}</label>
          <input type="text" name="full_name" required value="${res ? esc(res.full_name) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('resident_type'))}</label>
          <select name="type">
            <option value="owner" ${!res || res.type === 'owner' ? 'selected' : ''}>${esc(t('type_owner'))}</option>
            <option value="tenant" ${res && res.type === 'tenant' ? 'selected' : ''}>${esc(t('type_tenant'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('phone'))}</label>
          <input type="text" name="phone" value="${res ? esc(res.phone) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('email'))}</label>
          <input type="email" name="email" value="${res ? esc(res.email) : ''}">
        </div>
      </div>

      ${!res ? `
        <label class="checkbox-row">
          <input type="checkbox" id="chkCreateAcc" name="create_account">
          <span>${esc(t('create_user_account'))}</span>
        </label>
        <div id="accFields" class="form-grid hidden">
          <div class="form-group">
            <label>${esc(t('username'))}</label>
            <input type="text" name="username" id="resUsername">
          </div>
          <div class="form-group">
            <label>${esc(t('password'))}</label>
            <input type="password" name="password" id="resPassword">
          </div>
        </div>
      ` : ''}

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  const chk = document.getElementById('chkCreateAcc');
  if (chk) {
    chk.addEventListener('change', () => {
      document.getElementById('accFields').classList.toggle('hidden', !chk.checked);
    });
  }

  document.getElementById('resForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());
    body.create_account = chk ? chk.checked : false;
    try {
      const resp = res
        ? await api(`/api/residents/${res.id}`, { method: 'PUT', body })
        : await api('/api/residents', { method: 'POST', body });
      closeModal();
      showToast(t(resp.messageKey));
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

function openCreateAccountModal(residentId, name) {
  openModal(`${t('create_account_btn')} - ${name}`, `
    <form id="accForm">
      <div class="form-group">
        <label>${esc(t('username'))}</label>
        <input type="text" name="username" required>
      </div>
      <div class="form-group">
        <label>${esc(t('password'))}</label>
        <input type="password" name="password" required minlength="4">
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('accForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = await api(`/api/residents/${residentId}/account`, { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderDues(container) {
  const isAdmin = state.user.role === 'admin';
  const allDues = await api('/api/dues');
  const months = [...new Set(allDues.map(d => d.month))];

  let filtered = allDues;
  if (state.duesMonth !== 'all') {
    filtered = filtered.filter(d => d.month === state.duesMonth);
  }
  if (state.duesFilter === 'paid') {
    filtered = filtered.filter(d => d.status === 'paid');
  } else if (state.duesFilter === 'unpaid') {
    filtered = filtered.filter(d => d.status === 'unpaid');
  } else if (state.duesFilter === 'overdue') {
    filtered = filtered.filter(d => d.is_overdue);
  }

  container.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-group">
        <div class="btn-group-tabs">
          <button type="button" class="tab-btn ${state.duesFilter === 'all' ? 'active' : ''}" data-filter="all">${esc(t('filter_all'))}</button>
          <button type="button" class="tab-btn ${state.duesFilter === 'paid' ? 'active' : ''}" data-filter="paid">${esc(t('filter_paid'))}</button>
          <button type="button" class="tab-btn ${state.duesFilter === 'unpaid' ? 'active' : ''}" data-filter="unpaid">${esc(t('filter_unpaid'))}</button>
          <button type="button" class="tab-btn ${state.duesFilter === 'overdue' ? 'active' : ''}" data-filter="overdue">${esc(t('filter_overdue'))}</button>
        </div>
        <select id="duesMonthSelect" style="width:auto">
          <option value="all">${esc(t('filter_all'))} (${esc(t('month'))})</option>
          ${months.map(m => `<option value="${esc(m)}" ${state.duesMonth === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
        </select>
      </div>
      ${isAdmin ? `
        <div class="toolbar-group">
          <button type="button" id="btnDuesReport" class="btn btn-secondary">${esc(t('create_dues_report'))}</button>
          <button type="button" id="btnGenDues" class="btn btn-primary">+ ${esc(t('generate_dues'))}</button>
        </div>
      ` : ''}
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('apartment'))}</th>
              <th>${esc(t('month'))}</th>
              <th>${esc(t('amount'))}</th>
              <th>${esc(t('due_date'))}</th>
              <th>${esc(t('status'))}</th>
              <th>${esc(t('paid_date'))}</th>
              <th>${esc(t('actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length ? filtered.map(d => {
              const badgeClass = d.status === 'paid' ? 'badge-success' : (d.is_overdue ? 'badge-danger' : 'badge-warning');
              const badgeText = d.status === 'paid' ? t('status_paid') : (d.is_overdue ? t('status_overdue') : t('status_unpaid'));
              return `
                <tr>
                  <td>${esc(t('apartment'))} ${d.apartment_no} (${esc(d.tenant_name || d.owner_name)})</td>
                  <td>${esc(d.month)}</td>
                  <td><strong>${esc(formatMoney(d.amount))}</strong></td>
                  <td>${esc(formatDate(d.due_date))}</td>
                  <td><span class="badge ${badgeClass}">${esc(badgeText)}</span></td>
                  <td>${d.paid_date ? esc(formatDate(d.paid_date)) : '-'}</td>
                  <td>
                    ${d.status === 'unpaid' ? `<button type="button" class="btn btn-primary btn-sm btn-pos" data-id="${d.id}">${esc(t('pay_online'))}</button>` : '-'}
                    ${isAdmin && d.status === 'unpaid' ? `<button type="button" class="btn btn-success btn-sm btn-pay" data-id="${d.id}">${esc(t('record_payment'))}</button>` : ''}
                    ${isAdmin && d.status === 'unpaid' ? `<button type="button" class="btn btn-danger btn-sm btn-del" data-id="${d.id}">${esc(t('delete'))}</button>` : ''}
                  </td>
                </tr>
              `;
            }).join('') : `<tr><td colspan="7">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('.btn-pos').forEach(btn => {
    const due = allDues.find(d => d.id === Number(btn.dataset.id));
    if (due) {
      btn.addEventListener('click', () => openPosModal(due, () => renderDues(container)));
    }
  });

  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.duesFilter = btn.dataset.filter;
      renderDues(container);
    });
  });

  document.getElementById('duesMonthSelect').addEventListener('change', e => {
    state.duesMonth = e.target.value;
    renderDues(container);
  });

  if (isAdmin) {
    document.getElementById('btnDuesReport').addEventListener('click', () => {
      state.reportType = 'dues';
      navigateTo('reports');
    });

    document.getElementById('btnGenDues').addEventListener('click', async () => {
      const apartments = await api('/api/apartments');
      const d = new Date();
      let defMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      for (let step = 0; step < 24; step++) {
        const check = new Date(d.getFullYear(), d.getMonth() + step, 1);
        const ym = `${check.getFullYear()}-${String(check.getMonth() + 1).padStart(2, '0')}`;
        if (!months.includes(ym)) {
          defMonth = ym;
          break;
        }
      }
      openModal(t('generate_dues'), `
        <form id="genDuesForm">
          <div class="form-group">
            <label>${esc(t('month'))}</label>
            <input type="month" id="genDuesMonth" name="month" required value="${defMonth}">
          </div>
          <div class="form-group">
            <label>${esc(t('due_date'))}</label>
            <input type="date" id="genDuesDate" name="due_date" required value="${defMonth}-10">
          </div>
          <div class="form-group">
            <label>${esc(t('target_apartment'))}</label>
            <select name="apartment_id">
              <option value="all">${esc(t('all_occupied_apartments'))}</option>
              ${apartments.map(a => `<option value="${a.id}">${esc(t('apartment'))} ${a.apartment_no} - ${esc(a.owner_name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>${esc(t('custom_amount_optional'))}</label>
            <input type="number" name="amount" min="1" step="0.01">
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
            <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
          </div>
        </form>
      `);

      document.getElementById('genDuesMonth').addEventListener('change', e => {
        if (e.target.value) {
          document.getElementById('genDuesDate').value = `${e.target.value}-10`;
        }
      });

      document.getElementById('genDuesForm').addEventListener('submit', async e => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target).entries());
        try {
          const res = await api('/api/dues/generate', { method: 'POST', body });
          closeModal();
          state.duesFilter = 'all';
          state.duesMonth = 'all';
          showToast(t(res.messageKey, { count: res.createdCount }));
          loadNotifications();
          renderDues(container);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('.btn-pay').forEach(btn => {
      const due = allDues.find(d => d.id === Number(btn.dataset.id));
      btn.addEventListener('click', () => {
        openModal(t('record_payment'), `
          <form id="payDueForm">
            <div class="form-group">
              <label>${esc(t('payer_name'))}</label>
              <input type="text" name="payer_name" required value="${esc(due.tenant_name || due.owner_name)}">
            </div>
            <div class="form-group">
              <label>${esc(t('payment_date'))}</label>
              <input type="date" name="payment_date" required value="${todayISO()}">
            </div>
            <div class="form-group">
              <label>${esc(t('description'))}</label>
              <input type="text" name="description" value="${esc(due.month)} - ${esc(t('apartment'))} ${due.apartment_no}">
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
              <button type="submit" class="btn btn-success">${esc(t('save'))}</button>
            </div>
          </form>
        `);

        document.getElementById('payDueForm').addEventListener('submit', async e => {
          e.preventDefault();
          const body = Object.fromEntries(new FormData(e.target).entries());
          try {
            const res = await api(`/api/dues/${due.id}/pay`, { method: 'POST', body });
            closeModal();
            showToast(t(res.messageKey));
            loadNotifications();
            renderDues(container);
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });
    });

    container.querySelectorAll('.btn-del').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(t('confirm_delete'))) return;
        try {
          const res = await api(`/api/dues/${btn.dataset.id}`, { method: 'DELETE' });
          showToast(t(res.messageKey));
          loadNotifications();
          renderDues(container);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }
}

function openPosModal(due, onSuccess) {
  const defaultHolder = state.user ? state.user.full_name : '';
  openModal(t('pos_title'), `
    <div class="pos-card-preview">
      <div class="pos-card-top">
        <div class="pos-card-chip"></div>
        <span>3D SECURE POS</span>
      </div>
      <div id="posPreviewNum" class="pos-card-number">•••• •••• •••• ••••</div>
      <div class="pos-card-bottom">
        <span id="posPreviewHolder">${esc(defaultHolder || 'AD SOYAD')}</span>
        <span id="posPreviewExp">AA/YY</span>
      </div>
    </div>

    <div class="pos-amount-banner">
      <span>${esc(t('pos_amount_due'))} (${esc(t('apartment'))} ${due.apartment_no || '-'} • ${esc(due.month)})</span>
      <strong>${esc(formatMoney(due.amount))}</strong>
    </div>

    <form id="posPayForm">
      <div class="form-group">
        <label>${esc(t('pos_card_holder'))}</label>
        <input type="text" id="posHolder" name="card_holder" required value="${esc(defaultHolder)}">
      </div>
      <div class="form-group">
        <label>${esc(t('pos_card_number'))}</label>
        <input type="text" id="posCardNum" name="card_number" required maxlength="19" placeholder="4543 6000 0000 1234">
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('pos_expiry'))}</label>
          <input type="text" id="posExpiry" name="expiry" required maxlength="5" placeholder="12/28">
        </div>
        <div class="form-group">
          <label>${esc(t('pos_cvv'))}</label>
          <input type="password" id="posCvv" name="cvv" required maxlength="4" placeholder="123">
        </div>
      </div>
      <div class="pos-3d-box">
        <div><strong>${esc(t('pos_3d_code'))}:</strong> ${esc(t('pos_3d_hint'))}</div>
      </div>
      <div class="form-group">
        <input type="text" id="pos3d" name="code_3d" required maxlength="6" placeholder="123456">
      </div>
      <div class="modal-actions" style="justify-content:space-between;flex-wrap:wrap">
        <button type="button" id="btnFillTestCard" class="btn btn-secondary btn-sm">${esc(t('pos_fill_test'))}</button>
        <div>
          <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
          <button type="submit" id="btnPosSubmit" class="btn btn-success">${esc(t('pos_pay_now'))}</button>
        </div>
      </div>
    </form>
  `);

  const holderIn = document.getElementById('posHolder');
  const numIn = document.getElementById('posCardNum');
  const expIn = document.getElementById('posExpiry');

  holderIn.addEventListener('input', () => {
    document.getElementById('posPreviewHolder').textContent = holderIn.value.trim() || 'AD SOYAD';
  });

  numIn.addEventListener('input', () => {
    const digits = numIn.value.replace(/\D/g, '').slice(0, 16);
    numIn.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    document.getElementById('posPreviewNum').textContent = numIn.value || '•••• •••• •••• ••••';
  });

  expIn.addEventListener('input', () => {
    let val = expIn.value.replace(/\D/g, '').slice(0, 4);
    if (val.length >= 3) val = `${val.slice(0, 2)}/${val.slice(2)}`;
    expIn.value = val;
    document.getElementById('posPreviewExp').textContent = val || 'AA/YY';
  });

  document.getElementById('btnFillTestCard').addEventListener('click', () => {
    if (!holderIn.value.trim()) holderIn.value = 'Mehmet Kaya';
    numIn.value = '4543 6000 1234 5678';
    expIn.value = '12/28';
    document.getElementById('posCvv').value = '345';
    document.getElementById('pos3d').value = '123456';
    document.getElementById('posPreviewHolder').textContent = holderIn.value.trim();
    document.getElementById('posPreviewNum').textContent = numIn.value;
    document.getElementById('posPreviewExp').textContent = expIn.value;
  });

  document.getElementById('posPayForm').addEventListener('submit', async e => {
    e.preventDefault();
    const submitBtn = document.getElementById('btnPosSubmit');
    const body = Object.fromEntries(new FormData(e.target).entries());
    submitBtn.disabled = true;
    submitBtn.textContent = t('pos_processing');
    try {
      const res = await api(`/api/dues/${due.id}/pos-pay`, { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      loadNotifications();
      if (onSuccess) await onSuccess();
      if (res.payment) openReceiptModal(res.payment);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = t('pos_pay_now');
      showToast(err.message, 'error');
    }
  });
}

async function renderBills(container) {
  const rows = await api('/api/bills');

  container.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-group"></div>
      <button type="button" id="btnAddBill" class="btn btn-primary">+ ${esc(t('add_bill'))}</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('bill_title'))}</th>
              <th>${esc(t('category'))}</th>
              <th>${esc(t('amount'))}</th>
              <th>${esc(t('bill_date'))}</th>
              <th>${esc(t('due_date'))}</th>
              <th>${esc(t('status'))}</th>
              <th>${esc(t('document'))}</th>
              <th>${esc(t('actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(b => `
              <tr>
                <td><strong>${esc(b.title)}</strong><div style="font-size:11.5px;color:#64748b">${esc(b.description)}</div></td>
                <td>${esc(translateCategory(b.category))}</td>
                <td>${esc(formatMoney(b.amount))}</td>
                <td>${esc(formatDate(b.bill_date))}</td>
                <td>${esc(formatDate(b.due_date))}</td>
                <td><span class="badge ${b.status === 'paid' ? 'badge-success' : 'badge-danger'}">${esc(t(b.status === 'paid' ? 'status_paid' : 'status_unpaid'))}</span></td>
                <td>${b.document_path ? `<a href="${esc(b.document_path)}" target="_blank" class="btn btn-secondary btn-sm">${esc(t('view_document'))}</a>` : '-'}</td>
                <td>
                  <button type="button" class="btn btn-primary btn-sm btn-edit" data-id="${b.id}">${esc(t('edit'))}</button>
                  <button type="button" class="btn btn-danger btn-sm btn-del" data-id="${b.id}">${esc(t('delete'))}</button>
                </td>
              </tr>
            `).join('') : `<tr><td colspan="8">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btnAddBill').addEventListener('click', () => openBillModal());
  container.querySelectorAll('.btn-edit').forEach(btn => {
    const bill = rows.find(r => r.id === Number(btn.dataset.id));
    btn.addEventListener('click', () => openBillModal(bill));
  });
  container.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm(t('confirm_delete'))) return;
      try {
        const res = await api(`/api/bills/${btn.dataset.id}`, { method: 'DELETE' });
        showToast(t(res.messageKey));
        loadNotifications();
        renderBills(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function openBillModal(bill = null) {
  const categories = ['electricity', 'water', 'natural_gas', 'elevator', 'cleaning', 'staff', 'internet', 'other'];
  openModal(bill ? t('edit_bill') : t('add_bill'), `
    <form id="billForm">
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('bill_title'))}</label>
          <input type="text" name="title" required value="${bill ? esc(bill.title) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('category'))}</label>
          <select name="category">
            ${categories.map(c => `<option value="${c}" ${bill && bill.category === c ? 'selected' : ''}>${esc(translateCategory(c))}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('amount'))}</label>
          <input type="number" name="amount" required min="0.01" step="0.01" value="${bill ? bill.amount : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('status'))}</label>
          <select name="status">
            <option value="unpaid" ${!bill || bill.status === 'unpaid' ? 'selected' : ''}>${esc(t('status_unpaid'))}</option>
            <option value="paid" ${bill && bill.status === 'paid' ? 'selected' : ''}>${esc(t('status_paid'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('bill_date'))}</label>
          <input type="date" name="bill_date" required value="${bill ? bill.bill_date : todayISO()}">
        </div>
        <div class="form-group">
          <label>${esc(t('due_date'))}</label>
          <input type="date" name="due_date" required value="${bill ? bill.due_date : todayISO()}">
        </div>
      </div>
      <div class="form-group">
        <label>${esc(t('description'))}</label>
        <textarea name="description" rows="2">${bill ? esc(bill.description) : ''}</textarea>
      </div>
      <div class="form-group">
        <label>${esc(t('document'))}</label>
        <input type="file" name="document" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx">
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('billForm').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = bill
        ? await api(`/api/bills/${bill.id}`, { method: 'PUT', body: fd })
        : await api('/api/bills', { method: 'POST', body: fd });
      closeModal();
      showToast(t(res.messageKey));
      loadNotifications();
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderFinance(container) {
  const data = await api('/api/income-expenses');
  const s = data.summary;

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card green"><div class="kpi-label">${esc(t('total_income'))}</div><div class="kpi-value">${esc(formatMoney(s.totalIncome))}</div></div>
      <div class="kpi-card red"><div class="kpi-label">${esc(t('total_expense'))}</div><div class="kpi-value">${esc(formatMoney(s.totalExpense))}</div></div>
      <div class="kpi-card"><div class="kpi-label">${esc(t('net_balance'))}</div><div class="kpi-value">${esc(formatMoney(s.balance))}</div></div>
    </div>

    <div class="toolbar">
      <div class="toolbar-group"></div>
      <button type="button" id="btnAddIE" class="btn btn-primary">+ ${esc(t('add_transaction'))}</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('transaction_date'))}</th>
              <th>${esc(t('transaction_type'))}</th>
              <th>${esc(t('category'))}</th>
              <th>${esc(t('title'))}</th>
              <th>${esc(t('amount'))}</th>
              <th>${esc(t('actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${data.items.length ? data.items.map(item => `
              <tr>
                <td>${esc(formatDate(item.transaction_date))}</td>
                <td><span class="badge ${item.type === 'income' ? 'badge-success' : 'badge-danger'}">${esc(t(item.type))}</span></td>
                <td>${esc(translateCategory(item.category))}</td>
                <td><strong>${esc(item.title)}</strong><div style="font-size:11.5px;color:#64748b">${esc(item.description)}</div></td>
                <td><strong>${esc(formatMoney(item.amount))}</strong></td>
                <td>
                  ${item.payment_id || item.bill_id
                    ? `<span class="badge badge-neutral">${esc(t('auto_linked'))}</span>`
                    : `
                      <button type="button" class="btn btn-primary btn-sm btn-edit" data-id="${item.id}">${esc(t('edit'))}</button>
                      <button type="button" class="btn btn-danger btn-sm btn-del" data-id="${item.id}">${esc(t('delete'))}</button>
                    `}
                </td>
              </tr>
            `).join('') : `<tr><td colspan="6">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btnAddIE').addEventListener('click', () => openFinanceModal());
  container.querySelectorAll('.btn-edit').forEach(btn => {
    const item = data.items.find(i => i.id === Number(btn.dataset.id));
    btn.addEventListener('click', () => openFinanceModal(item));
  });
  container.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm(t('confirm_delete'))) return;
      try {
        const res = await api(`/api/income-expenses/${btn.dataset.id}`, { method: 'DELETE' });
        showToast(t(res.messageKey));
        renderFinance(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function openFinanceModal(item = null) {
  const categories = ['dues', 'extra_payment', 'other_income', 'electricity', 'water', 'natural_gas', 'maintenance', 'cleaning', 'staff_salary', 'other_expense'];
  openModal(item ? t('edit_transaction') : t('add_transaction'), `
    <form id="ieForm">
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('transaction_type'))}</label>
          <select name="type">
            <option value="income" ${!item || item.type === 'income' ? 'selected' : ''}>${esc(t('income'))}</option>
            <option value="expense" ${item && item.type === 'expense' ? 'selected' : ''}>${esc(t('expense'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('category'))}</label>
          <select name="category">
            ${categories.map(c => `<option value="${c}" ${item && item.category === c ? 'selected' : ''}>${esc(translateCategory(c))}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('title'))}</label>
          <input type="text" name="title" required value="${item ? esc(item.title) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('amount'))}</label>
          <input type="number" name="amount" required min="0.01" step="0.01" value="${item ? item.amount : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('transaction_date'))}</label>
          <input type="date" name="transaction_date" required value="${item ? item.transaction_date : todayISO()}">
        </div>
      </div>
      <div class="form-group">
        <label>${esc(t('description'))}</label>
        <textarea name="description" rows="2">${item ? esc(item.description) : ''}</textarea>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('ieForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = item
        ? await api(`/api/income-expenses/${item.id}`, { method: 'PUT', body })
        : await api('/api/income-expenses', { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderPayments(container) {
  const isAdmin = state.user.role === 'admin';
  const rows = await api('/api/payments');
  let apartments = [];
  if (isAdmin) {
    apartments = await api('/api/apartments');
  }

  container.innerHTML = `
    ${isAdmin ? `
      <div class="toolbar">
        <div class="toolbar-group"></div>
        <button type="button" id="btnAddPay" class="btn btn-primary">+ ${esc(t('add_payment'))}</button>
      </div>
    ` : ''}
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('receipt_no'))}</th>
              <th>${esc(t('payment_date'))}</th>
              <th>${esc(t('apartment'))}</th>
              <th>${esc(t('payer_name'))}</th>
              <th>${esc(t('payment_type'))}</th>
              <th>${esc(t('amount'))}</th>
              <th>${esc(t('description'))}</th>
              <th>${esc(t('actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(p => `
              <tr>
                <td><strong>${esc(p.receipt_no)}</strong></td>
                <td>${esc(formatDate(p.payment_date))}</td>
                <td>${esc(t('apartment'))} ${p.apartment_no}</td>
                <td>${esc(p.payer_name)}</td>
                <td>${esc(translatePaymentType(p.payment_type))}</td>
                <td><strong>${esc(formatMoney(p.amount))}</strong></td>
                <td>${esc(p.description || '-')}</td>
                <td>
                  <button type="button" class="btn btn-secondary btn-sm btn-rec" data-id="${p.id}">${esc(t('receipt'))}</button>
                  ${isAdmin ? `
                    <button type="button" class="btn btn-primary btn-sm btn-edit" data-id="${p.id}">${esc(t('edit'))}</button>
                    <button type="button" class="btn btn-danger btn-sm btn-del" data-id="${p.id}">${esc(t('delete'))}</button>
                  ` : ''}
                </td>
              </tr>
            `).join('') : `<tr><td colspan="8">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('.btn-rec').forEach(btn => {
    const pay = rows.find(r => r.id === Number(btn.dataset.id));
    btn.addEventListener('click', () => openReceiptModal(pay));
  });

  if (isAdmin) {
    document.getElementById('btnAddPay').addEventListener('click', () => openPaymentModal(null, apartments));
    container.querySelectorAll('.btn-edit').forEach(btn => {
      const pay = rows.find(r => r.id === Number(btn.dataset.id));
      btn.addEventListener('click', () => openPaymentModal(pay, apartments));
    });
    container.querySelectorAll('.btn-del').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(t('confirm_delete'))) return;
        try {
          const res = await api(`/api/payments/${btn.dataset.id}`, { method: 'DELETE' });
          showToast(t(res.messageKey));
          renderPayments(container);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }
}

function openPaymentModal(pay = null, apartments = []) {
  openModal(pay ? t('edit_payment') : t('add_payment'), `
    <form id="payForm">
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('apartment'))}</label>
          <select name="apartment_id" required>
            ${apartments.map(a => `<option value="${a.id}" ${pay && pay.apartment_id === a.id ? 'selected' : ''}>${esc(t('apartment'))} ${a.apartment_no} (${esc(a.owner_name)})</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('payer_name'))}</label>
          <input type="text" name="payer_name" required value="${pay ? esc(pay.payer_name) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('payment_type'))}</label>
          <select name="payment_type">
            <option value="dues" ${!pay || pay.payment_type === 'dues' ? 'selected' : ''}>${esc(t('ptype_dues'))}</option>
            <option value="extra" ${pay && pay.payment_type === 'extra' ? 'selected' : ''}>${esc(t('ptype_extra'))}</option>
            <option value="other" ${pay && pay.payment_type === 'other' ? 'selected' : ''}>${esc(t('ptype_other'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('amount'))}</label>
          <input type="number" name="amount" required min="0.01" step="0.01" value="${pay ? pay.amount : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('payment_date'))}</label>
          <input type="date" name="payment_date" required value="${pay ? pay.payment_date : todayISO()}">
        </div>
      </div>
      <div class="form-group">
        <label>${esc(t('description'))}</label>
        <textarea name="description" rows="2">${pay ? esc(pay.description) : ''}</textarea>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('payForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = pay
        ? await api(`/api/payments/${pay.id}`, { method: 'PUT', body })
        : await api('/api/payments', { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

function openReceiptModal(pay) {
  const aptName = state.settings ? state.settings.apartment_name : t('app_title');
  const aptAddr = state.settings ? state.settings.apartment_address : '';

  openModal(t('receipt_title'), `
    <div class="receipt-box">
      <div class="receipt-head">
        <h4>${esc(aptName)}</h4>
        <div style="font-size:12px;color:#64748b">${esc(aptAddr)}</div>
        <div style="margin-top:8px;font-weight:700">${esc(t('receipt_title'))}</div>
      </div>
      <div class="receipt-row"><span>${esc(t('receipt_no'))}:</span><strong>${esc(pay.receipt_no)}</strong></div>
      <div class="receipt-row"><span>${esc(t('payment_date'))}:</span><strong>${esc(formatDate(pay.payment_date))}</strong></div>
      <div class="receipt-row"><span>${esc(t('apartment'))}:</span><strong>${esc(t('apartment'))} ${pay.apartment_no}</strong></div>
      <div class="receipt-row"><span>${esc(t('payer_name'))}:</span><strong>${esc(pay.payer_name)}</strong></div>
      <div class="receipt-row"><span>${esc(t('payment_type'))}:</span><strong>${esc(translatePaymentType(pay.payment_type))}</strong></div>
      <div class="receipt-row"><span>${esc(t('description'))}:</span><strong>${esc(pay.description || '-')}</strong></div>
      <div class="receipt-row" style="font-size:16px;border-bottom:none;padding-top:12px">
        <span>${esc(t('amount'))}:</span><strong>${esc(formatMoney(pay.amount))}</strong>
      </div>
    </div>
    <div class="modal-actions">
      <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('close'))}</button>
      <button type="button" class="btn btn-primary" onclick="window.print()">${esc(t('print_receipt'))}</button>
    </div>
  `);
}

async function renderAnnouncements(container) {
  const isAdmin = state.user.role === 'admin';
  const rows = await api('/api/announcements');

  container.innerHTML = `
    ${isAdmin ? `
      <div class="toolbar">
        <div class="toolbar-group"></div>
        <button type="button" id="btnAddAnn" class="btn btn-primary">+ ${esc(t('add_announcement'))}</button>
      </div>
    ` : ''}
    <div>
      ${rows.length ? rows.map(a => `
        <div class="announcement-item">
          <div class="announcement-top">
            <div>
              <div class="announcement-title">${esc(a.title)}</div>
              <div class="announcement-meta">${esc(formatDate(a.announcement_date))} • ${esc(t('published_by'))}: ${esc(a.created_by)}</div>
            </div>
            ${isAdmin ? `
              <div>
                <button type="button" class="btn btn-primary btn-sm btn-edit" data-id="${a.id}">${esc(t('edit'))}</button>
                <button type="button" class="btn btn-danger btn-sm btn-del" data-id="${a.id}">${esc(t('delete'))}</button>
              </div>
            ` : ''}
          </div>
          <div>${esc(a.content)}</div>
        </div>
      `).join('') : `<div class="card"><div class="card-body">${esc(t('no_data'))}</div></div>`}
    </div>
  `;

  if (isAdmin) {
    document.getElementById('btnAddAnn').addEventListener('click', () => openAnnouncementModal());
    container.querySelectorAll('.btn-edit').forEach(btn => {
      const ann = rows.find(r => r.id === Number(btn.dataset.id));
      btn.addEventListener('click', () => openAnnouncementModal(ann));
    });
    container.querySelectorAll('.btn-del').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(t('confirm_delete'))) return;
        try {
          const res = await api(`/api/announcements/${btn.dataset.id}`, { method: 'DELETE' });
          showToast(t(res.messageKey));
          renderAnnouncements(container);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }
}

function openAnnouncementModal(ann = null) {
  openModal(ann ? t('edit_announcement') : t('add_announcement'), `
    <form id="annForm">
      <div class="form-group">
        <label>${esc(t('title'))}</label>
        <input type="text" name="title" required value="${ann ? esc(ann.title) : ''}">
      </div>
      <div class="form-group">
        <label>${esc(t('announcement_date'))}</label>
        <input type="date" name="announcement_date" required value="${ann ? ann.announcement_date : todayISO()}">
      </div>
      <div class="form-group">
        <label>${esc(t('content'))}</label>
        <textarea name="content" rows="4" required>${ann ? esc(ann.content) : ''}</textarea>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('annForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = ann
        ? await api(`/api/announcements/${ann.id}`, { method: 'PUT', body })
        : await api('/api/announcements', { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderComplaints(container) {
  const isAdmin = state.user.role === 'admin';
  const rows = await api('/api/complaints');
  let apartments = [];
  if (isAdmin) {
    apartments = await api('/api/apartments');
  }

  container.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-group"></div>
      <button type="button" id="btnAddComp" class="btn btn-primary">+ ${esc(t('add_complaint'))}</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('created_date'))}</th>
              <th>${esc(t('apartment'))}</th>
              <th>${esc(t('title'))}</th>
              <th>${esc(t('description'))}</th>
              <th>${esc(t('status'))}</th>
              <th>${esc(t('admin_reply'))}</th>
              <th>${esc(t('actions'))}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(c => `
              <tr>
                <td>${esc(formatDate(c.created_at))}</td>
                <td>${esc(t('apartment'))} ${c.apartment_no}<div style="font-size:11.5px;color:#64748b">${esc(c.resident_name)}</div></td>
                <td><strong>${esc(c.title)}</strong></td>
                <td class="wrap-cell">${esc(c.description)}</td>
                <td>${translateComplaintStatus(c.status)}</td>
                <td class="wrap-cell">${esc(c.admin_reply || '-')}</td>
                <td>
                  ${isAdmin ? `<button type="button" class="btn btn-primary btn-sm btn-reply" data-id="${c.id}">${esc(t('reply_complaint'))}</button>` : ''}
                  ${(isAdmin || c.status === 'pending') ? `<button type="button" class="btn btn-danger btn-sm btn-del" data-id="${c.id}">${esc(t('delete'))}</button>` : ''}
                </td>
              </tr>
            `).join('') : `<tr><td colspan="7">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btnAddComp').addEventListener('click', () => {
    openModal(t('add_complaint'), `
      <form id="compForm">
        ${isAdmin ? `
          <div class="form-group">
            <label>${esc(t('apartment'))}</label>
            <select name="apartment_id">
              ${apartments.map(a => `<option value="${a.id}">${esc(t('apartment'))} ${a.apartment_no}</option>`).join('')}
            </select>
          </div>
        ` : ''}
        <div class="form-group">
          <label>${esc(t('title'))}</label>
          <input type="text" name="title" required>
        </div>
        <div class="form-group">
          <label>${esc(t('description'))}</label>
          <textarea name="description" rows="4" required></textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
          <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
        </div>
      </form>
    `);

    document.getElementById('compForm').addEventListener('submit', async e => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target).entries());
      try {
        const res = await api('/api/complaints', { method: 'POST', body });
        closeModal();
        showToast(t(res.messageKey));
        loadNotifications();
        renderComplaints(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  if (isAdmin) {
    container.querySelectorAll('.btn-reply').forEach(btn => {
      const comp = rows.find(r => r.id === Number(btn.dataset.id));
      btn.addEventListener('click', () => {
        openModal(t('reply_complaint'), `
          <form id="replyCompForm">
            <div class="form-group">
              <label>${esc(t('status'))}</label>
              <select name="status">
                <option value="pending" ${comp.status === 'pending' ? 'selected' : ''}>${esc(t('status_pending'))}</option>
                <option value="in_progress" ${comp.status === 'in_progress' ? 'selected' : ''}>${esc(t('status_in_progress'))}</option>
                <option value="resolved" ${comp.status === 'resolved' ? 'selected' : ''}>${esc(t('status_resolved'))}</option>
              </select>
            </div>
            <div class="form-group">
              <label>${esc(t('admin_reply'))}</label>
              <textarea name="admin_reply" rows="4">${esc(comp.admin_reply || '')}</textarea>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
              <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
            </div>
          </form>
        `);

        document.getElementById('replyCompForm').addEventListener('submit', async e => {
          e.preventDefault();
          const body = Object.fromEntries(new FormData(e.target).entries());
          try {
            const res = await api(`/api/complaints/${comp.id}`, { method: 'PUT', body });
            closeModal();
            showToast(t(res.messageKey));
            loadNotifications();
            renderComplaints(container);
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });
    });
  }

  container.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm(t('confirm_delete'))) return;
      try {
        const res = await api(`/api/complaints/${btn.dataset.id}`, { method: 'DELETE' });
        showToast(t(res.messageKey));
        loadNotifications();
        renderComplaints(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

async function renderReports(container) {
  const qs = new URLSearchParams({
    type: state.reportType,
    period: state.reportPeriod,
    month: state.reportMonth,
    year: state.reportYear
  }).toString();

  const data = await api(`/api/reports?${qs}`);

  container.innerHTML = `
    <div class="card">
      <div class="card-body">
        <div class="form-grid">
          <div class="form-group">
            <label>${esc(t('report_type'))}</label>
            <select id="repType">
              <option value="dues" ${state.reportType === 'dues' ? 'selected' : ''}>${esc(t('rep_dues'))}</option>
              <option value="income" ${state.reportType === 'income' ? 'selected' : ''}>${esc(t('rep_income'))}</option>
              <option value="expense" ${state.reportType === 'expense' ? 'selected' : ''}>${esc(t('rep_expense'))}</option>
              <option value="bills" ${state.reportType === 'bills' ? 'selected' : ''}>${esc(t('rep_bills'))}</option>
              <option value="payments" ${state.reportType === 'payments' ? 'selected' : ''}>${esc(t('rep_payments'))}</option>
            </select>
          </div>
          <div class="form-group">
            <label>${esc(t('report_period'))}</label>
            <select id="repPeriod">
              <option value="monthly" ${state.reportPeriod === 'monthly' ? 'selected' : ''}>${esc(t('period_monthly'))}</option>
              <option value="yearly" ${state.reportPeriod === 'yearly' ? 'selected' : ''}>${esc(t('period_yearly'))}</option>
            </select>
          </div>
          <div class="form-group ${state.reportPeriod === 'yearly' ? 'hidden' : ''}" id="repMonthWrap">
            <label>${esc(t('month'))}</label>
            <input type="month" id="repMonth" value="${esc(state.reportMonth)}">
          </div>
          <div class="form-group ${state.reportPeriod === 'monthly' ? 'hidden' : ''}" id="repYearWrap">
            <label>${esc(t('year'))}</label>
            <input type="number" id="repYear" min="2020" max="2035" value="${esc(state.reportYear)}">
          </div>
        </div>
        <div class="toolbar-group">
          <button type="button" id="btnRunReport" class="btn btn-primary">${esc(t('show_report'))}</button>
          <button type="button" id="btnPdf" class="btn btn-danger">${esc(t('export_pdf'))}</button>
          <button type="button" id="btnExcel" class="btn btn-success">${esc(t('export_excel'))}</button>
        </div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">${esc(t('record_count'))}</div><div class="kpi-value">${data.count}</div></div>
      <div class="kpi-card green"><div class="kpi-label">${esc(t('amount'))}</div><div class="kpi-value">${esc(formatMoney(data.totalAmount))}</div></div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('transaction_date'))}</th>
              <th>${esc(t('title'))}</th>
              <th>${esc(t('category'))}</th>
              <th>${esc(t('amount'))}</th>
              <th>${esc(t('description'))}</th>
            </tr>
          </thead>
          <tbody>
            ${data.rows.length ? data.rows.map(r => {
              if (state.reportType === 'dues') {
                return `
                  <tr>
                    <td>${esc(r.date_col)}</td>
                    <td>${esc(t('apartment'))} ${r.apartment_no}</td>
                    <td><span class="badge ${r.status === 'paid' ? 'badge-success' : 'badge-warning'}">${esc(t(r.status === 'paid' ? 'status_paid' : 'status_unpaid'))}</span></td>
                    <td>${esc(formatMoney(r.amount))}</td>
                    <td>${esc(formatDate(r.due_date))}</td>
                  </tr>
                `;
              }
              if (state.reportType === 'bills') {
                return `
                  <tr>
                    <td>${esc(formatDate(r.date_col))}</td>
                    <td>${esc(r.title)}</td>
                    <td>${esc(translateCategory(r.category))} (${esc(t(r.status === 'paid' ? 'status_paid' : 'status_unpaid'))})</td>
                    <td>${esc(formatMoney(r.amount))}</td>
                    <td>${esc(r.extra || '-')}</td>
                  </tr>
                `;
              }
              if (state.reportType === 'payments') {
                return `
                  <tr>
                    <td>${esc(formatDate(r.date_col))}</td>
                    <td>${esc(t('apartment'))} ${r.apartment_no} - ${esc(r.payer_name)}</td>
                    <td>${esc(translatePaymentType(r.category))}</td>
                    <td>${esc(formatMoney(r.amount))}</td>
                    <td>${esc(r.extra)}</td>
                  </tr>
                `;
              }
              return `
                <tr>
                  <td>${esc(formatDate(r.date_col))}</td>
                  <td>${esc(r.title)}</td>
                  <td>${esc(translateCategory(r.category))}</td>
                  <td>${esc(formatMoney(r.amount))}</td>
                  <td>${esc(r.extra || '-')}</td>
                </tr>
              `;
            }).join('') : `<tr><td colspan="5">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('repPeriod').addEventListener('change', e => {
    const isYearly = e.target.value === 'yearly';
    document.getElementById('repMonthWrap').classList.toggle('hidden', isYearly);
    document.getElementById('repYearWrap').classList.toggle('hidden', !isYearly);
  });

  function syncReportFilters() {
    state.reportType = document.getElementById('repType').value;
    state.reportPeriod = document.getElementById('repPeriod').value;
    state.reportMonth = document.getElementById('repMonth').value;
    state.reportYear = document.getElementById('repYear').value;
  }

  document.getElementById('btnRunReport').addEventListener('click', () => {
    syncReportFilters();
    renderReports(container);
  });

  document.getElementById('btnPdf').addEventListener('click', () => {
    syncReportFilters();
    const p = new URLSearchParams({
      type: state.reportType,
      period: state.reportPeriod,
      month: state.reportMonth,
      year: state.reportYear,
      lang: state.lang
    }).toString();
    window.location.href = `/api/reports/export/pdf?${p}`;
  });

  document.getElementById('btnExcel').addEventListener('click', () => {
    syncReportFilters();
    const p = new URLSearchParams({
      type: state.reportType,
      period: state.reportPeriod,
      month: state.reportMonth,
      year: state.reportYear,
      lang: state.lang
    }).toString();
    window.location.href = `/api/reports/export/excel?${p}`;
  });
}

async function renderSettings(container) {
  const isAdmin = state.user.role === 'admin';
  const settings = await api('/api/settings');
  state.settings = settings;

  let users = [];
  let apartments = [];
  if (isAdmin) {
    [users, apartments] = await Promise.all([api('/api/users'), api('/api/apartments')]);
  }

  container.innerHTML = `
    ${isAdmin ? `
      <div class="card">
        <div class="card-header"><div class="card-title">${esc(t('settings_apartment'))}</div></div>
        <div class="card-body">
          <form id="settingsForm">
            <div class="form-grid">
              <div class="form-group">
                <label>${esc(t('apartment_name'))}</label>
                <input type="text" name="apartment_name" required value="${esc(settings.apartment_name)}">
              </div>
              <div class="form-group">
                <label>${esc(t('apartment_address'))}</label>
                <input type="text" name="apartment_address" required value="${esc(settings.apartment_address)}">
              </div>
              <div class="form-group">
                <label>${esc(t('manager_name'))}</label>
                <input type="text" name="manager_name" required value="${esc(settings.manager_name)}">
              </div>
              <div class="form-group">
                <label>${esc(t('manager_phone'))}</label>
                <input type="text" name="manager_phone" value="${esc(settings.manager_phone)}">
              </div>
              <div class="form-group">
                <label>${esc(t('manager_email'))}</label>
                <input type="email" name="manager_email" value="${esc(settings.manager_email)}">
              </div>
              <div class="form-group">
                <label>${esc(t('default_fee'))}</label>
                <input type="number" name="default_fee" required min="1" step="0.01" value="${settings.default_fee}">
              </div>
            </div>
            <button type="submit" class="btn btn-primary">${esc(t('save_settings'))}</button>
          </form>
        </div>
      </div>
    ` : ''}

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><div class="card-title">${esc(t('settings_language'))}</div></div>
        <div class="card-body">
          <div class="form-group">
            <label>${esc(t('settings_language'))}</label>
            <select id="settingsLangSelect">
              <option value="tr" ${state.lang === 'tr' ? 'selected' : ''}>${esc(t('language_tr'))}</option>
              <option value="en" ${state.lang === 'en' ? 'selected' : ''}>${esc(t('language_en'))}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">${esc(t('settings_password'))}</div></div>
        <div class="card-body">
          <form id="pwdForm">
            <div class="form-group">
              <label>${esc(t('current_password'))}</label>
              <input type="password" name="currentPassword" required>
            </div>
            <div class="form-group">
              <label>${esc(t('new_password'))}</label>
              <input type="password" name="newPassword" required minlength="4">
            </div>
            <div class="form-group">
              <label>${esc(t('confirm_password'))}</label>
              <input type="password" name="confirmPassword" required minlength="4">
            </div>
            <button type="submit" class="btn btn-primary">${esc(t('update_password'))}</button>
          </form>
        </div>
      </div>
    </div>

    ${isAdmin ? `
      <div class="card">
        <div class="card-header">
          <div class="card-title">${esc(t('settings_users'))}</div>
          <button type="button" id="btnAddUser" class="btn btn-primary btn-sm">+ ${esc(t('add_user'))}</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>${esc(t('username'))}</th>
                <th>${esc(t('full_name'))}</th>
                <th>${esc(t('role'))}</th>
                <th>${esc(t('apartment'))}</th>
                <th>${esc(t('actions'))}</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td><strong>${esc(u.username)}</strong></td>
                  <td>${esc(u.full_name)}</td>
                  <td><span class="badge ${u.role === 'admin' ? 'badge-info' : 'badge-neutral'}">${esc(t(u.role === 'admin' ? 'role_admin' : 'role_resident'))}</span></td>
                  <td>${u.apartment_no ? `${esc(t('apartment'))} ${u.apartment_no}` : '-'}</td>
                  <td>
                    ${u.id !== state.user.id ? `<button type="button" class="btn btn-danger btn-sm btn-del-user" data-id="${u.id}">${esc(t('delete'))}</button>` : '-'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : ''}
  `;

  document.getElementById('settingsLangSelect').addEventListener('change', async e => {
    await setLanguage(e.target.value, true);
    showToast(t('msg_language_updated'));
  });

  document.getElementById('pwdForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    if (body.newPassword !== body.confirmPassword) {
      showToast(t('err_password_mismatch'), 'error');
      return;
    }
    try {
      const res = await api('/api/auth/password', { method: 'PUT', body });
      e.target.reset();
      showToast(t(res.messageKey));
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  if (isAdmin) {
    document.getElementById('settingsForm').addEventListener('submit', async e => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target).entries());
      try {
        const res = await api('/api/settings', { method: 'PUT', body });
        state.settings = res.settings;
        renderShellInfo();
        showToast(t(res.messageKey));
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('btnAddUser').addEventListener('click', () => {
      openModal(t('add_user'), `
        <form id="addUserForm">
          <div class="form-group">
            <label>${esc(t('username'))}</label>
            <input type="text" name="username" required>
          </div>
          <div class="form-group">
            <label>${esc(t('full_name'))}</label>
            <input type="text" name="full_name" required>
          </div>
          <div class="form-group">
            <label>${esc(t('password'))}</label>
            <input type="password" name="password" required minlength="4">
          </div>
          <div class="form-group">
            <label>${esc(t('role'))}</label>
            <select name="role" id="newUserRole">
              <option value="resident">${esc(t('role_resident'))}</option>
              <option value="admin">${esc(t('role_admin'))}</option>
            </select>
          </div>
          <div class="form-group" id="newUserAptWrap">
            <label>${esc(t('apartment'))}</label>
            <select name="apartment_id">
              ${apartments.map(a => `<option value="${a.id}">${esc(t('apartment'))} ${a.apartment_no}</option>`).join('')}
            </select>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
            <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
          </div>
        </form>
      `);

      document.getElementById('newUserRole').addEventListener('change', e => {
        document.getElementById('newUserAptWrap').classList.toggle('hidden', e.target.value === 'admin');
      });

      document.getElementById('addUserForm').addEventListener('submit', async e => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.target).entries());
        try {
          const res = await api('/api/users', { method: 'POST', body });
          closeModal();
          showToast(t(res.messageKey));
          renderSettings(container);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    container.querySelectorAll('.btn-del-user').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(t('confirm_delete'))) return;
        try {
          const res = await api(`/api/users/${btn.dataset.id}`, { method: 'DELETE' });
          showToast(t(res.messageKey));
          renderSettings(container);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }
}

async function renderMaintenance(container) {
  const isAdmin = state.user.role === 'admin';
  const rows = await api('/api/maintenance');

  const prioBadge = p => {
    if (p === 'high') return `<span class="badge badge-danger">${esc(t('prio_high'))}</span>`;
    if (p === 'low') return `<span class="badge badge-neutral">${esc(t('prio_low'))}</span>`;
    return `<span class="badge badge-warning">${esc(t('prio_medium'))}</span>`;
  };

  const statBadge = s => {
    if (s === 'completed') return `<span class="badge badge-success">${esc(t('mstat_completed'))}</span>`;
    if (s === 'in_progress') return `<span class="badge badge-info">${esc(t('mstat_in_progress'))}</span>`;
    if (s === 'scheduled') return `<span class="badge badge-warning">${esc(t('mstat_scheduled'))}</span>`;
    return `<span class="badge badge-danger">${esc(t('mstat_reported'))}</span>`;
  };

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card red"><div class="kpi-label">${esc(t('mstat_reported'))}</div><div class="kpi-value">${rows.filter(r => r.status === 'reported').length}</div></div>
      <div class="kpi-card amber"><div class="kpi-label">${esc(t('mstat_scheduled'))} / ${esc(t('mstat_in_progress'))}</div><div class="kpi-value">${rows.filter(r => r.status === 'scheduled' || r.status === 'in_progress').length}</div></div>
      <div class="kpi-card green"><div class="kpi-label">${esc(t('mstat_completed'))}</div><div class="kpi-value">${rows.filter(r => r.status === 'completed').length}</div></div>
    </div>

    <div class="toolbar">
      <div class="toolbar-group"></div>
      <button type="button" id="btnAddMaint" class="btn btn-primary">+ ${esc(t('add_maintenance'))}</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${esc(t('created_date'))}</th>
              <th>${esc(t('title'))}</th>
              <th>${esc(t('maint_area'))}</th>
              <th>${esc(t('maint_priority'))}</th>
              <th>${esc(t('status'))}</th>
              <th>${esc(t('maint_reported_by'))}</th>
              <th>${esc(t('maint_assigned_to'))}</th>
              <th>${esc(t('maint_cost'))}</th>
              ${isAdmin ? `<th>${esc(t('actions'))}</th>` : ''}
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(m => `
              <tr>
                <td>${esc(formatDate(m.created_at))}</td>
                <td class="wrap-cell"><strong>${esc(m.title)}</strong><div style="font-size:11.5px;color:#64748b">${esc(m.notes || '')}</div></td>
                <td>${esc(t(`area_${m.area}`))}</td>
                <td>${prioBadge(m.priority)}</td>
                <td>${statBadge(m.status)}</td>
                <td>${esc(m.reported_by)}</td>
                <td>${esc(m.assigned_to || '-')}</td>
                <td>${m.estimated_cost > 0 ? esc(formatMoney(m.estimated_cost)) : '-'}</td>
                ${isAdmin ? `
                  <td>
                    <button type="button" class="btn btn-primary btn-sm btn-edit" data-id="${m.id}">${esc(t('edit'))}</button>
                    <button type="button" class="btn btn-danger btn-sm btn-del" data-id="${m.id}">${esc(t('delete'))}</button>
                  </td>
                ` : ''}
              </tr>
            `).join('') : `<tr><td colspan="${isAdmin ? 9 : 8}">${esc(t('no_data'))}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('btnAddMaint').addEventListener('click', () => openMaintenanceModal(null, isAdmin));

  if (isAdmin) {
    container.querySelectorAll('.btn-edit').forEach(btn => {
      const task = rows.find(r => r.id === Number(btn.dataset.id));
      btn.addEventListener('click', () => openMaintenanceModal(task, true));
    });
    container.querySelectorAll('.btn-del').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(t('confirm_delete'))) return;
        try {
          const res = await api(`/api/maintenance/${btn.dataset.id}`, { method: 'DELETE' });
          showToast(t(res.messageKey));
          loadNotifications();
          renderMaintenance(container);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }
}

function openMaintenanceModal(task = null, isAdmin = false) {
  const areas = ['elevator', 'plumbing', 'electrical', 'roof', 'garden', 'garage', 'common_area', 'other'];
  openModal(task ? t('edit_maintenance') : t('add_maintenance'), `
    <form id="maintForm">
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('title'))}</label>
          <input type="text" name="title" required value="${task ? esc(task.title) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('maint_area'))}</label>
          <select name="area">
            ${areas.map(a => `<option value="${a}" ${task && task.area === a ? 'selected' : ''}>${esc(t(`area_${a}`))}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('maint_priority'))}</label>
          <select name="priority">
            <option value="low" ${task && task.priority === 'low' ? 'selected' : ''}>${esc(t('prio_low'))}</option>
            <option value="medium" ${!task || task.priority === 'medium' ? 'selected' : ''}>${esc(t('prio_medium'))}</option>
            <option value="high" ${task && task.priority === 'high' ? 'selected' : ''}>${esc(t('prio_high'))}</option>
          </select>
        </div>
        ${isAdmin ? `
          <div class="form-group">
            <label>${esc(t('status'))}</label>
            <select name="status">
              <option value="reported" ${!task || task.status === 'reported' ? 'selected' : ''}>${esc(t('mstat_reported'))}</option>
              <option value="scheduled" ${task && task.status === 'scheduled' ? 'selected' : ''}>${esc(t('mstat_scheduled'))}</option>
              <option value="in_progress" ${task && task.status === 'in_progress' ? 'selected' : ''}>${esc(t('mstat_in_progress'))}</option>
              <option value="completed" ${task && task.status === 'completed' ? 'selected' : ''}>${esc(t('mstat_completed'))}</option>
            </select>
          </div>
          <div class="form-group">
            <label>${esc(t('maint_assigned_to'))}</label>
            <input type="text" name="assigned_to" value="${task ? esc(task.assigned_to) : ''}">
          </div>
          <div class="form-group">
            <label>${esc(t('maint_cost'))}</label>
            <input type="number" name="estimated_cost" min="0" step="0.01" value="${task ? task.estimated_cost : 0}">
          </div>
          <div class="form-group">
            <label>${esc(t('maint_scheduled_date'))}</label>
            <input type="date" name="scheduled_date" value="${task ? esc(task.scheduled_date) : ''}">
          </div>
        ` : ''}
      </div>
      <div class="form-group">
        <label>${esc(t('maint_notes'))}</label>
        <textarea name="notes" rows="3">${task ? esc(task.notes) : ''}</textarea>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('maintForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = task
        ? await api(`/api/maintenance/${task.id}`, { method: 'PUT', body })
        : await api('/api/maintenance', { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      loadNotifications();
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

const CAR_SVG = `
  <svg class="car-svg" viewBox="0 0 64 128" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="48" height="112" rx="16" fill="#f1f5f9" stroke="#334155" stroke-width="2.5"/>
    <rect x="13" y="24" width="38" height="22" rx="6" fill="#1e293b"/>
    <rect x="15" y="86" width="34" height="16" rx="5" fill="#1e293b"/>
    <rect x="15" y="48" width="34" height="34" rx="5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
    <rect x="4" y="32" width="5" height="10" rx="2" fill="#334155"/>
    <rect x="55" y="32" width="5" height="10" rx="2" fill="#334155"/>
    <rect x="14" y="9" width="10" height="4" rx="2" fill="#fde047"/>
    <rect x="40" y="9" width="10" height="4" rx="2" fill="#fde047"/>
    <rect x="14" y="115" width="10" height="3" rx="1" fill="#ef4444"/>
    <rect x="40" y="115" width="10" height="3" rx="1" fill="#ef4444"/>
  </svg>
`;

function renderParkingBayHtml(p, isAdmin) {
  const isMine = !isAdmin && state.user.apartment_id && p.apartment_id === state.user.apartment_id;
  const cls = p.status === 'available' ? 'available' : (p.is_overdue ? 'overdue' : 'occupied');
  const tag = p.spot_type === 'guest' ? 'M' : (p.spot_type === 'disabled' ? 'E' : '');
  const titleTip = `${p.spot_code}${p.apartment_no ? ` | ${t('apartment')} ${p.apartment_no}` : ''}${p.vehicle_plate ? ` | ${p.vehicle_plate}` : ''}${p.vehicle_model ? ` (${p.vehicle_model})` : ''}`;

  return `
    <div class="parking-bay-col">
      <div class="parking-bay ${cls} ${isMine ? 'mine' : ''}" data-spot-id="${p.id}" title="${esc(titleTip)}">
        ${tag ? `<span class="bay-type-tag">${tag}</span>` : ''}
        ${p.status === 'occupied' ? CAR_SVG : `<span class="bay-code">${esc(p.spot_code)}</span>`}
      </div>
      <div class="bay-code">${esc(p.spot_code)}</div>
      <div class="bay-sub">${p.status === 'occupied' ? esc(p.vehicle_plate || (p.apartment_no ? `D.${p.apartment_no}` : '-')) : (p.apartment_no ? `D.${p.apartment_no}` : esc(t('pstat_available')))}</div>
    </div>
  `;
}

async function renderParking(container) {
  const isAdmin = state.user.role === 'admin';
  const data = await api('/api/parking');
  const allSpots = data.spots || [];
  const logs = data.logs || [];

  let apartments = [];
  if (isAdmin) {
    apartments = await api('/api/apartments');
  }

  let visibleSpots = allSpots;
  if (state.parkFloor !== 'all') {
    visibleSpots = visibleSpots.filter(s => s.floor === state.parkFloor);
  }
  if (state.parkZone !== 'all') {
    visibleSpots = visibleSpots.filter(s => s.spot_type === state.parkZone);
  }

  const topRow = visibleSpots.filter(s => s.spot_code.startsWith('S'));
  const rSpots = visibleSpots.filter(s => !s.spot_code.startsWith('S'));
  const midIdx = Math.ceil(rSpots.length / 2);
  const midRow = rSpots.slice(0, midIdx);
  const botRow = rSpots.slice(midIdx);

  const totalCount = Math.max(1, visibleSpots.length);
  const emptyCount = visibleSpots.filter(s => s.status === 'available').length;
  const overdueCount = visibleSpots.filter(s => s.status === 'occupied' && s.is_overdue).length;
  const filledCount = visibleSpots.filter(s => s.status === 'occupied' && !s.is_overdue).length;

  const emptyPct = Math.round((emptyCount / totalCount) * 100);
  const filledPct = Math.round((filledCount / totalCount) * 100);
  const overduePct = Math.max(0, 100 - emptyPct - filledPct);

  const r = 42;
  const circ = 2 * Math.PI * r;
  const emptyLen = (emptyCount / totalCount) * circ;
  const filledLen = (filledCount / totalCount) * circ;
  const overdueLen = (overdueCount / totalCount) * circ;

  const slots = ['08', '10', '12', '14', '16', '18'];
  const hourly = slots.map(h => {
    const hNum = Number(h);
    const inCnt = logs.filter(l => {
      const hr = Number((l.log_time.split(' ')[1] || '00').split(':')[0]);
      return l.action === 'IN' && hr >= hNum && hr < hNum + 2;
    }).length;
    const outCnt = logs.filter(l => {
      const hr = Number((l.log_time.split(' ')[1] || '00').split(':')[0]);
      return l.action === 'OUT' && hr >= hNum && hr < hNum + 2;
    }).length;
    return { label: `${h}:00`, inCnt, outCnt };
  });
  const maxIo = Math.max(1, ...hourly.flatMap(x => [x.inCnt, x.outCnt]));

  container.innerHTML = `
    <div class="parking-dashboard">
      <div class="parking-map-card">
        <div class="parking-controls">
          <div class="parking-filters">
            <div class="parking-filter-item">
              <label>${esc(t('park_zoom'))}</label>
              <select id="parkZoomSel">
                <option value="0.85" ${state.parkZoom === '0.85' ? 'selected' : ''}>85%</option>
                <option value="1" ${state.parkZoom === '1' ? 'selected' : ''}>100%</option>
                <option value="1.15" ${state.parkZoom === '1.15' ? 'selected' : ''}>115%</option>
              </select>
            </div>
            <div class="parking-filter-item">
              <label>${esc(t('park_floor'))}</label>
              <select id="parkFloorSel">
                <option value="ground" ${state.parkFloor === 'ground' ? 'selected' : ''}>${esc(t('park_floor_ground'))}</option>
                <option value="b1" ${state.parkFloor === 'b1' ? 'selected' : ''}>${esc(t('park_floor_b1'))}</option>
                <option value="all" ${state.parkFloor === 'all' ? 'selected' : ''}>${esc(t('park_floor_all'))}</option>
              </select>
            </div>
            <div class="parking-filter-item">
              <label>${esc(t('park_zone'))}</label>
              <select id="parkZoneSel">
                <option value="all" ${state.parkZone === 'all' ? 'selected' : ''}>${esc(t('filter_all'))}</option>
                <option value="resident" ${state.parkZone === 'resident' ? 'selected' : ''}>${esc(t('ptype_resident'))}</option>
                <option value="guest" ${state.parkZone === 'guest' ? 'selected' : ''}>${esc(t('ptype_guest'))}</option>
                <option value="disabled" ${state.parkZone === 'disabled' ? 'selected' : ''}>${esc(t('ptype_disabled'))}</option>
              </select>
            </div>
          </div>

          <div class="toolbar-group">
            <span class="live-pill"><span class="live-dot"></span>${esc(t('park_live'))}</span>
            ${isAdmin ? `<button type="button" id="btnAddPark" class="btn btn-primary btn-sm">+ ${esc(t('add_parking'))}</button>` : ''}
          </div>
        </div>

        <div class="parking-lot-scroll">
          <div class="parking-lot-canvas" style="transform:scale(${esc(state.parkZoom)})">
            ${topRow.length ? `<div class="parking-row-wrap">${topRow.map(p => renderParkingBayHtml(p, isAdmin)).join('')}</div>` : ''}

            <div class="parking-lane">
              <span class="parking-entry-badge">&raquo;&raquo;&raquo; ${esc(t('park_entry'))}</span>
              <span>${esc(state.settings ? state.settings.apartment_name : '')}</span>
              <span>&larr; &rarr;</span>
            </div>

            ${midRow.length ? `<div class="parking-row-wrap" style="margin-bottom:12px">${midRow.map(p => renderParkingBayHtml(p, isAdmin)).join('')}</div>` : ''}
            ${botRow.length ? `<div class="parking-row-wrap">${botRow.map(p => renderParkingBayHtml(p, isAdmin)).join('')}</div>` : ''}
            ${!visibleSpots.length ? `<div style="padding:30px;text-align:center;color:#64748b">${esc(t('no_data'))}</div>` : ''}
          </div>
        </div>
      </div>

      <div class="parking-side-panel">
        <div class="card" style="margin-bottom:0">
          <div class="card-header"><div class="card-title">${esc(t('park_summary'))}</div></div>
          <div class="card-body">
            <div class="donut-wrap">
              <svg width="110" height="110" viewBox="0 0 110 110">
                <circle cx="55" cy="55" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="16"/>
                <circle cx="55" cy="55" r="${r}" fill="none" stroke="#10b981" stroke-width="16"
                  stroke-dasharray="${emptyLen} ${circ}" transform="rotate(-90 55 55)"/>
                <circle cx="55" cy="55" r="${r}" fill="none" stroke="#f87171" stroke-width="16"
                  stroke-dasharray="${filledLen} ${circ}" stroke-dashoffset="${-emptyLen}" transform="rotate(-90 55 55)"/>
                <circle cx="55" cy="55" r="${r}" fill="none" stroke="#fbbf24" stroke-width="16"
                  stroke-dasharray="${overdueLen} ${circ}" stroke-dashoffset="${-(emptyLen + filledLen)}" transform="rotate(-90 55 55)"/>
                <text x="55" y="59" text-anchor="middle" font-size="14" font-weight="700" fill="#0e223d">${visibleSpots.length}</text>
              </svg>
              <div class="donut-legend">
                <div class="donut-legend-row"><span class="donut-dot" style="background:#10b981"></span><span>${esc(t('park_empty_spots'))}: <strong>${emptyCount} (${emptyPct}%)</strong></span></div>
                <div class="donut-legend-row"><span class="donut-dot" style="background:#f87171"></span><span>${esc(t('park_filled_spots'))}: <strong>${filledCount} (${filledPct}%)</strong></span></div>
                <div class="donut-legend-row"><span class="donut-dot" style="background:#fbbf24"></span><span>${esc(t('park_overdue'))}: <strong>${overdueCount} (${overduePct}%)</strong></span></div>
              </div>
            </div>

            <div style="margin-top:16px;font-size:12px;font-weight:700;color:#0e223d">${esc(t('park_in_out_chart'))}</div>
            <div class="io-chart">
              ${hourly.map(h => `
                <div class="io-col">
                  <div class="io-bars">
                    <div class="io-bar in" style="height:${Math.max(4, Math.round((h.inCnt / maxIo) * 65))}px" title="${esc(t('park_in'))}: ${h.inCnt}"></div>
                    <div class="io-bar out" style="height:${Math.max(4, Math.round((h.outCnt / maxIo) * 65))}px" title="${esc(t('park_out'))}: ${h.outCnt}"></div>
                  </div>
                  <div class="io-lbl">${h.label}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom:0">
          <div class="card-header"><div class="card-title">${esc(t('park_activity'))}</div></div>
          <div class="card-body">
            <div class="activity-list">
              ${logs.length ? logs.map(l => {
                const isIn = l.action === 'IN';
                const floorTxt = l.floor === 'b1' ? t('park_floor_b1') : t('park_floor_ground');
                const msgText = isIn
                  ? t('park_log_in', { plate: l.vehicle_plate || '-', spot: l.spot_code })
                  : t('park_log_out', { plate: l.vehicle_plate || '-', spot: l.spot_code });
                return `
                  <div class="activity-item">
                    <div class="activity-badge ${isIn ? 'in' : 'out'}">${esc(t(isIn ? 'park_in' : 'park_out'))}</div>
                    <div>
                      <div style="font-weight:700;color:#0e223d">${esc(floorTxt)} - ${esc(l.spot_code)}</div>
                      <div style="font-size:11px;color:#64748b">${esc(l.log_time)}</div>
                      <div style="font-size:12px;color:#334155">${esc(msgText)}</div>
                    </div>
                  </div>
                `;
              }).join('') : `<div>${esc(t('no_data'))}</div>`}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('parkZoomSel').addEventListener('change', e => {
    state.parkZoom = e.target.value;
    renderParking(container);
  });
  document.getElementById('parkFloorSel').addEventListener('change', e => {
    state.parkFloor = e.target.value;
    renderParking(container);
  });
  document.getElementById('parkZoneSel').addEventListener('change', e => {
    state.parkZone = e.target.value;
    renderParking(container);
  });

  if (isAdmin) {
    document.getElementById('btnAddPark').addEventListener('click', () => openParkingModal(null, apartments));
  }

  container.querySelectorAll('.parking-bay').forEach(bay => {
    bay.addEventListener('click', () => {
      const spot = allSpots.find(s => s.id === Number(bay.dataset.spotId));
      if (spot) openSpotActionModal(spot, isAdmin, apartments, container);
    });
  });
}

function openSpotActionModal(spot, isAdmin, apartments, container) {
  const isMine = !isAdmin && state.user.apartment_id && spot.apartment_id === state.user.apartment_id;
  const floorLabel = spot.floor === 'b1' ? t('park_floor_b1') : t('park_floor_ground');

  openModal(`${spot.spot_code} - ${floorLabel}`, `
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">
      <div><strong>${esc(t('spot_type'))}:</strong> ${esc(t(`ptype_${spot.spot_type}`))}</div>
      <div><strong>${esc(t('apartment'))}:</strong> ${spot.apartment_no ? `${esc(t('apartment'))} ${spot.apartment_no} (${esc(spot.tenant_name || spot.owner_name)})` : esc(t('unassigned'))}</div>
      <div><strong>${esc(t('vehicle_plate'))}:</strong> ${esc(spot.vehicle_plate || '-')}</div>
      <div><strong>${esc(t('vehicle_model'))}:</strong> ${esc(spot.vehicle_model || '-')}</div>
      <div><strong>${esc(t('status'))}:</strong> <span class="badge ${spot.status === 'occupied' ? 'badge-danger' : 'badge-success'}">${esc(t(`pstat_${spot.status}`))}</span></div>
      ${spot.notes ? `<div><strong>${esc(t('description'))}:</strong> ${esc(spot.notes)}</div>` : ''}
    </div>

    <div class="modal-actions" style="flex-wrap:wrap">
      ${(isAdmin || isMine) ? `
        <button type="button" id="btnSpotToggle" class="btn ${spot.status === 'occupied' ? 'btn-success' : 'btn-warning'}">
          ${esc(t(spot.status === 'occupied' ? 'park_mark_out' : 'park_mark_in'))}
        </button>
      ` : ''}
      ${isAdmin ? `
        <button type="button" id="btnSpotEdit" class="btn btn-primary">${esc(t('edit'))}</button>
        <button type="button" id="btnSpotDel" class="btn btn-danger">${esc(t('delete'))}</button>
      ` : (isMine ? `<button type="button" id="btnSpotMyCar" class="btn btn-primary">${esc(t('edit_my_vehicle'))}</button>` : '')}
      <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('close'))}</button>
    </div>
  `);

  const toggleBtn = document.getElementById('btnSpotToggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', async () => {
      try {
        const res = await api(`/api/parking/${spot.id}/toggle`, { method: 'POST' });
        closeModal();
        showToast(t(res.messageKey));
        renderParking(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  const editBtn = document.getElementById('btnSpotEdit');
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      closeModal();
      openParkingModal(spot, apartments);
    });
  }

  const delBtn = document.getElementById('btnSpotDel');
  if (delBtn) {
    delBtn.addEventListener('click', async () => {
      if (!confirm(t('confirm_delete'))) return;
      try {
        const res = await api(`/api/parking/${spot.id}`, { method: 'DELETE' });
        closeModal();
        showToast(t(res.messageKey));
        renderParking(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  const myCarBtn = document.getElementById('btnSpotMyCar');
  if (myCarBtn) {
    myCarBtn.addEventListener('click', () => {
      closeModal();
      openMyVehicleModal(spot);
    });
  }
}

function openParkingModal(spot = null, apartments = []) {
  openModal(spot ? t('edit_parking') : t('add_parking'), `
    <form id="parkForm">
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('spot_code'))}</label>
          <input type="text" name="spot_code" required value="${spot ? esc(spot.spot_code) : ''}" placeholder="S9">
        </div>
        <div class="form-group">
          <label>${esc(t('park_floor'))}</label>
          <select name="floor">
            <option value="ground" ${!spot || spot.floor === 'ground' ? 'selected' : ''}>${esc(t('park_floor_ground'))}</option>
            <option value="b1" ${spot && spot.floor === 'b1' ? 'selected' : ''}>${esc(t('park_floor_b1'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('spot_type'))}</label>
          <select name="spot_type">
            <option value="resident" ${!spot || spot.spot_type === 'resident' ? 'selected' : ''}>${esc(t('ptype_resident'))}</option>
            <option value="guest" ${spot && spot.spot_type === 'guest' ? 'selected' : ''}>${esc(t('ptype_guest'))}</option>
            <option value="disabled" ${spot && spot.spot_type === 'disabled' ? 'selected' : ''}>${esc(t('ptype_disabled'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('apartment'))}</label>
          <select name="apartment_id">
            <option value="">${esc(t('unassigned'))}</option>
            ${apartments.map(a => `<option value="${a.id}" ${spot && spot.apartment_id === a.id ? 'selected' : ''}>${esc(t('apartment'))} ${a.apartment_no} (${esc(a.owner_name)})</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('status'))}</label>
          <select name="status">
            <option value="available" ${!spot || spot.status === 'available' ? 'selected' : ''}>${esc(t('pstat_available'))}</option>
            <option value="occupied" ${spot && spot.status === 'occupied' ? 'selected' : ''}>${esc(t('pstat_occupied'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('vehicle_plate'))}</label>
          <input type="text" name="vehicle_plate" value="${spot ? esc(spot.vehicle_plate) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('vehicle_model'))}</label>
          <input type="text" name="vehicle_model" value="${spot ? esc(spot.vehicle_model) : ''}">
        </div>
      </div>
      <label class="checkbox-row">
        <input type="checkbox" name="is_overdue" ${spot && spot.is_overdue ? 'checked' : ''}>
        <span>${esc(t('park_overdue_flag'))}</span>
      </label>
      <div class="form-group">
        <label>${esc(t('description'))}</label>
        <input type="text" name="notes" value="${spot ? esc(spot.notes) : ''}">
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('parkForm').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    const body = Object.fromEntries(new FormData(form).entries());
    body.is_overdue = form.querySelector('[name="is_overdue"]').checked;
    try {
      const res = spot
        ? await api(`/api/parking/${spot.id}`, { method: 'PUT', body })
        : await api('/api/parking', { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

function openMyVehicleModal(spot) {
  openModal(`${t('edit_my_vehicle')} (${spot.spot_code})`, `
    <form id="myCarForm">
      <div class="form-group">
        <label>${esc(t('vehicle_plate'))}</label>
        <input type="text" name="vehicle_plate" value="${esc(spot.vehicle_plate)}">
      </div>
      <div class="form-group">
        <label>${esc(t('vehicle_model'))}</label>
        <input type="text" name="vehicle_model" value="${esc(spot.vehicle_model)}">
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('myCarForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = await api(`/api/parking/${spot.id}`, { method: 'PUT', body });
      closeModal();
      showToast(t(res.messageKey));
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderMeetings(container) {
  const isAdmin = state.user.role === 'admin';
  const rows = await api('/api/meetings');

  const meetStatusBadge = s => {
    if (s === 'voting_open') return `<span class="badge badge-info">${esc(t('meet_voting_open'))}</span>`;
    if (s === 'completed') return `<span class="badge badge-success">${esc(t('meet_completed'))}</span>`;
    return `<span class="badge badge-warning">${esc(t('meet_upcoming'))}</span>`;
  };

  container.innerHTML = `
    ${isAdmin ? `
      <div class="toolbar">
        <div class="toolbar-group"></div>
        <button type="button" id="btnAddMeet" class="btn btn-primary">+ ${esc(t('add_meeting'))}</button>
      </div>
    ` : ''}

    <div>
      ${rows.length ? rows.map(m => {
        const total = m.counts.total || 0;
        const yesPct = total ? Math.round((m.counts.yes / total) * 100) : 0;
        const noPct = total ? Math.round((m.counts.no / total) * 100) : 0;
        const absPct = total ? Math.round((m.counts.abstain / total) * 100) : 0;

        return `
          <div class="card">
            <div class="card-header">
              <div>
                <div class="card-title">${esc(m.title)} ${meetStatusBadge(m.status)}</div>
                <div class="announcement-meta">${esc(formatDate(m.meeting_date))} • ${esc(m.meeting_time)} • ${esc(m.location)}</div>
              </div>
              ${isAdmin ? `
                <div>
                  ${m.votes && m.votes.length ? `<button type="button" class="btn btn-secondary btn-sm btn-votes" data-id="${m.id}">${esc(t('vote_details'))}</button>` : ''}
                  <button type="button" class="btn btn-primary btn-sm btn-edit" data-id="${m.id}">${esc(t('edit'))}</button>
                  <button type="button" class="btn btn-danger btn-sm btn-del" data-id="${m.id}">${esc(t('delete'))}</button>
                </div>
              ` : ''}
            </div>
            <div class="card-body">
              <div style="margin-bottom:12px">
                <strong>${esc(t('meeting_agenda'))}:</strong>
                <div style="white-space:pre-line;margin-top:4px;color:#334155">${esc(m.agenda)}</div>
              </div>

              ${m.poll_question ? `
                <div style="background:#f8fafc;border:1px solid #dfe4ec;border-radius:8px;padding:14px;margin-bottom:12px">
                  <div style="font-weight:700;color:#0e223d;margin-bottom:8px">${esc(t('poll_question'))}: ${esc(m.poll_question)}</div>
                  <div style="display:flex;flex-wrap:wrap;gap:14px;font-size:13px;margin-bottom:10px">
                    <span><strong style="color:#15803d">${esc(t('vote_yes'))}:</strong> ${m.counts.yes} (${yesPct}%)</span>
                    <span><strong style="color:#b91c1c">${esc(t('vote_no'))}:</strong> ${m.counts.no} (${noPct}%)</span>
                    <span><strong style="color:#64748b">${esc(t('vote_abstain'))}:</strong> ${m.counts.abstain} (${absPct}%)</span>
                    <span><strong>${esc(t('total_votes'))}:</strong> ${total}</span>
                  </div>

                  ${m.my_vote ? `<div style="margin-bottom:10px;font-size:13px"><strong>${esc(t('your_vote'))}:</strong> <span class="badge badge-info">${esc(t(`vote_${m.my_vote}`))}</span></div>` : ''}

                  ${m.status === 'voting_open' && state.user.apartment_id ? `
                    <div class="toolbar-group">
                      <button type="button" class="btn btn-success btn-sm btn-cast" data-id="${m.id}" data-vote="yes">${esc(t('vote_yes'))}</button>
                      <button type="button" class="btn btn-danger btn-sm btn-cast" data-id="${m.id}" data-vote="no">${esc(t('vote_no'))}</button>
                      <button type="button" class="btn btn-secondary btn-sm btn-cast" data-id="${m.id}" data-vote="abstain">${esc(t('vote_abstain'))}</button>
                    </div>
                  ` : ''}
                </div>
              ` : ''}

              ${m.decision_notes ? `
                <div style="background:#dcfce7;border:1px solid #bbf7d0;border-radius:8px;padding:12px;color:#14532d">
                  <strong>${esc(t('decision_notes'))}:</strong> ${esc(m.decision_notes)}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }).join('') : `<div class="card"><div class="card-body">${esc(t('no_data'))}</div></div>`}
    </div>
  `;

  container.querySelectorAll('.btn-cast').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        const res = await api(`/api/meetings/${btn.dataset.id}/vote`, {
          method: 'POST',
          body: { vote: btn.dataset.vote }
        });
        showToast(t(res.messageKey));
        loadNotifications();
        renderMeetings(container);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  if (isAdmin) {
    document.getElementById('btnAddMeet').addEventListener('click', () => openMeetingModal());
    container.querySelectorAll('.btn-edit').forEach(btn => {
      const meet = rows.find(r => r.id === Number(btn.dataset.id));
      btn.addEventListener('click', () => openMeetingModal(meet));
    });
    container.querySelectorAll('.btn-votes').forEach(btn => {
      const meet = rows.find(r => r.id === Number(btn.dataset.id));
      btn.addEventListener('click', () => {
        openModal(`${t('vote_details')} - ${meet.title}`, `
          <div class="table-wrap">
            <table>
              <thead><tr><th>${esc(t('apartment'))}</th><th>${esc(t('cast_vote'))}</th><th>${esc(t('transaction_date'))}</th></tr></thead>
              <tbody>
                ${meet.votes.map(v => `
                  <tr>
                    <td>${esc(t('apartment'))} ${v.apartment_no}</td>
                    <td><span class="badge ${v.vote === 'yes' ? 'badge-success' : (v.vote === 'no' ? 'badge-danger' : 'badge-neutral')}">${esc(t(`vote_${v.vote}`))}</span></td>
                    <td>${esc(formatDate(v.voted_at))}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="modal-actions"><button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('close'))}</button></div>
        `);
      });
    });
    container.querySelectorAll('.btn-del').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm(t('confirm_delete'))) return;
        try {
          const res = await api(`/api/meetings/${btn.dataset.id}`, { method: 'DELETE' });
          showToast(t(res.messageKey));
          loadNotifications();
          renderMeetings(container);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }
}

function openMeetingModal(meet = null) {
  openModal(meet ? t('edit_meeting') : t('add_meeting'), `
    <form id="meetForm">
      <div class="form-grid">
        <div class="form-group">
          <label>${esc(t('title'))}</label>
          <input type="text" name="title" required value="${meet ? esc(meet.title) : ''}">
        </div>
        <div class="form-group">
          <label>${esc(t('status'))}</label>
          <select name="status">
            <option value="upcoming" ${!meet || meet.status === 'upcoming' ? 'selected' : ''}>${esc(t('meet_upcoming'))}</option>
            <option value="voting_open" ${meet && meet.status === 'voting_open' ? 'selected' : ''}>${esc(t('meet_voting_open'))}</option>
            <option value="completed" ${meet && meet.status === 'completed' ? 'selected' : ''}>${esc(t('meet_completed'))}</option>
          </select>
        </div>
        <div class="form-group">
          <label>${esc(t('meeting_date'))}</label>
          <input type="date" name="meeting_date" required value="${meet ? meet.meeting_date : todayISO()}">
        </div>
        <div class="form-group">
          <label>${esc(t('meeting_time'))}</label>
          <input type="text" name="meeting_time" required value="${meet ? esc(meet.meeting_time) : '19:30'}">
        </div>
      </div>
      <div class="form-group">
        <label>${esc(t('meeting_location'))}</label>
        <input type="text" name="location" required value="${meet ? esc(meet.location) : 'Apartman Toplantı Salonu'}">
      </div>
      <div class="form-group">
        <label>${esc(t('meeting_agenda'))}</label>
        <textarea name="agenda" rows="3" required>${meet ? esc(meet.agenda) : ''}</textarea>
      </div>
      <div class="form-group">
        <label>${esc(t('poll_question'))}</label>
        <input type="text" name="poll_question" value="${meet ? esc(meet.poll_question) : ''}">
      </div>
      <div class="form-group">
        <label>${esc(t('decision_notes'))}</label>
        <textarea name="decision_notes" rows="2">${meet ? esc(meet.decision_notes) : ''}</textarea>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">${esc(t('cancel'))}</button>
        <button type="submit" class="btn btn-primary">${esc(t('save'))}</button>
      </div>
    </form>
  `);

  document.getElementById('meetForm').addEventListener('submit', async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = meet
        ? await api(`/api/meetings/${meet.id}`, { method: 'PUT', body })
        : await api('/api/meetings', { method: 'POST', body });
      closeModal();
      showToast(t(res.messageKey));
      loadNotifications();
      renderPage();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function bootstrap() {
  applyStaticTranslations();

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang, true));
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', openMobileSidebar);
  document.getElementById('sidebarCloseBtn').addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebarOverlay').addEventListener('click', closeMobileSidebar);
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target.id === 'modalOverlay') closeModal();
  });

  document.getElementById('notifBtn').addEventListener('click', e => {
    e.stopPropagation();
    document.getElementById('notifDropdown').classList.toggle('hidden');
  });
  document.addEventListener('click', e => {
    const dd = document.getElementById('notifDropdown');
    if (!dd.classList.contains('hidden') && !e.target.closest('.notif-wrapper')) {
      dd.classList.add('hidden');
    }
  });

  document.getElementById('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = document.getElementById('loginError');
    errEl.classList.add('hidden');
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    try {
      const data = await api('/api/auth/login', {
        method: 'POST',
        body: { username, password }
      });
      state.user = data.user;
      state.settings = data.settings;
      state.lang = data.user.language || localStorage.getItem('lang') || 'tr';
      localStorage.setItem('lang', state.lang);
      state.page = 'dashboard';
      applyStaticTranslations();
      renderAuthView();
      renderShellInfo();
      renderSidebar();
      loadNotifications();
      renderPage();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  });

  try {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      state.user = data.user;
      state.settings = data.settings;
      state.lang = data.user.language || localStorage.getItem('lang') || 'tr';
      localStorage.setItem('lang', state.lang);
      applyStaticTranslations();
      renderAuthView();
      renderShellInfo();
      renderSidebar();
      loadNotifications();
      renderPage();
    } else {
      renderAuthView();
    }
  } catch (err) {
    renderAuthView();
  }
}

window.closeModal = closeModal;
document.addEventListener('DOMContentLoaded', bootstrap);
