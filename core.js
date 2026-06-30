/* ============================================================
   Smart Invoice Extractor Pro — Core JS
   Data store, utilities, toast, auth, theme
   ============================================================ */

'use strict';

// ── Constants ──────────────────────────────────────────────
const APP_KEY     = 'siep_v2';
const MAX_FILE_MB = 20;
const ALLOWED     = ['application/pdf','image/jpeg','image/png','image/jpg'];

// ── State store ─────────────────────────────────────────────
const Store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(`${APP_KEY}_${key}`)); }
    catch { return null; }
  },
  set(key, val) {
    localStorage.setItem(`${APP_KEY}_${key}`, JSON.stringify(val));
  },
  del(key) { localStorage.removeItem(`${APP_KEY}_${key}`); }
};

// ── Default data seed ─────────────────────────────────────
function seedData() {
  if (Store.get('seeded')) return;

  const docs = [
    {
      id: 'INV-2024-001', type: 'Invoice', status: 'Approved', date: '2024-03-01',
      supplier: 'Acme Corp Ltd', customer: 'TechFlow Industries',
      invoiceNo: 'INV-2024-001', poNo: 'PO-2024-089',
      dueDate: '2024-03-31', currency: 'USD',
      subtotal: 4200, tax: 504, discount: 0, shipping: 150, total: 4854,
      confidence: 97, paymentTerms: 'Net 30',
      supplierAddress: '123 Business Ave, New York NY 10001',
      customerAddress: '456 Tech Park, San Francisco CA 94105',
      taxRegNo: 'US-TAX-78541',
      lineItems: [
        { code:'SKU-001', desc:'Enterprise Software License', qty:2, unitPrice:1500, total:3000 },
        { code:'SKU-002', desc:'Support & Maintenance', qty:1, unitPrice:1200, total:1200 }
      ],
      auditTrail: [
        { user:'admin', action:'Uploaded', date:'2024-03-01 09:00' },
        { user:'admin', action:'Extracted', date:'2024-03-01 09:01' },
        { user:'admin', action:'Approved', date:'2024-03-02 10:30' }
      ],
      uploadDate: '2024-03-01', fileName: 'acme_invoice_march.pdf'
    },
    {
      id: 'PO-2024-089', type: 'Purchase Order', status: 'Under Review', date: '2024-03-05',
      supplier: 'Global Supplies Inc', customer: 'TechFlow Industries',
      invoiceNo: 'PO-2024-089', poNo: 'PO-2024-089',
      dueDate: '2024-04-05', currency: 'USD',
      subtotal: 7800, tax: 936, discount: 200, shipping: 0, total: 8536,
      confidence: 88, paymentTerms: 'Net 45',
      supplierAddress: '789 Warehouse Rd, Chicago IL 60601',
      customerAddress: '456 Tech Park, San Francisco CA 94105',
      taxRegNo: 'US-TAX-12345',
      lineItems: [
        { code:'COMP-A', desc:'Industrial Components Type A', qty:50, unitPrice:100, total:5000 },
        { code:'COMP-B', desc:'Industrial Components Type B', qty:28, unitPrice:100, total:2800 }
      ],
      auditTrail: [
        { user:'admin', action:'Uploaded', date:'2024-03-05 14:00' },
        { user:'admin', action:'Extracted', date:'2024-03-05 14:02' }
      ],
      uploadDate: '2024-03-05', fileName: 'global_po_march.png'
    },
    {
      id: 'DO-2024-042', type: 'Delivery Order', status: 'Extracted', date: '2024-03-08',
      supplier: 'FastShip Logistics', customer: 'TechFlow Industries',
      invoiceNo: 'DO-2024-042', poNo: 'PO-2024-089',
      dueDate: '2024-03-08', currency: 'USD',
      subtotal: 850, tax: 0, discount: 0, shipping: 0, total: 850,
      confidence: 73, paymentTerms: 'COD',
      supplierAddress: '321 Shipping Lane, Los Angeles CA 90001',
      customerAddress: '456 Tech Park, San Francisco CA 94105',
      taxRegNo: '',
      lineItems: [
        { code:'DEL-001', desc:'Delivery Package #1042', qty:1, unitPrice:850, total:850 }
      ],
      auditTrail: [
        { user:'admin', action:'Uploaded', date:'2024-03-08 11:00' },
        { user:'admin', action:'Extracted', date:'2024-03-08 11:03' }
      ],
      uploadDate: '2024-03-08', fileName: 'fastship_do_042.jpg'
    },
    {
      id: 'INV-2024-002', type: 'Invoice', status: 'Approved', date: '2024-03-12',
      supplier: 'CloudTech Solutions', customer: 'TechFlow Industries',
      invoiceNo: 'INV-2024-002', poNo: 'PO-2024-101',
      dueDate: '2024-04-12', currency: 'USD',
      subtotal: 12500, tax: 1500, discount: 500, shipping: 0, total: 13500,
      confidence: 99, paymentTerms: 'Net 30',
      supplierAddress: '500 Silicon Blvd, Austin TX 78701',
      customerAddress: '456 Tech Park, San Francisco CA 94105',
      taxRegNo: 'US-TAX-99887',
      lineItems: [
        { code:'CLD-001', desc:'Cloud Hosting - Annual Plan', qty:1, unitPrice:8000, total:8000 },
        { code:'CLD-002', desc:'Additional Storage (TB)', qty:5, unitPrice:500, total:2500 },
        { code:'CLD-003', desc:'Managed Services', qty:1, unitPrice:2000, total:2000 }
      ],
      auditTrail: [
        { user:'admin', action:'Uploaded', date:'2024-03-12 09:30' },
        { user:'admin', action:'Extracted', date:'2024-03-12 09:31' },
        { user:'admin', action:'Approved', date:'2024-03-13 08:00' }
      ],
      uploadDate: '2024-03-12', fileName: 'cloudtech_inv_002.pdf'
    },
    {
      id: 'REC-2024-007', type: 'Receipt', status: 'Draft', date: '2024-03-15',
      supplier: 'Office Depot', customer: 'TechFlow Industries',
      invoiceNo: 'REC-2024-007', poNo: '',
      dueDate: '', currency: 'USD',
      subtotal: 320, tax: 28.8, discount: 0, shipping: 0, total: 348.80,
      confidence: 65, paymentTerms: 'Paid',
      supplierAddress: '100 Main St, Denver CO 80201',
      customerAddress: '456 Tech Park, San Francisco CA 94105',
      taxRegNo: '',
      lineItems: [
        { code:'OFF-001', desc:'Office Supplies Bundle', qty:1, unitPrice:200, total:200 },
        { code:'OFF-002', desc:'Printer Cartridges x4', qty:4, unitPrice:30, total:120 }
      ],
      auditTrail: [
        { user:'admin', action:'Uploaded', date:'2024-03-15 15:00' }
      ],
      uploadDate: '2024-03-15', fileName: 'office_depot_receipt.png'
    }
  ];

  const settings = {
    companyName: 'TechFlow Industries',
    companyLogo: '',
    currency: 'USD',
    dateFormat: 'YYYY-MM-DD',
    theme: 'light',
    ocrLang: 'eng'
  };

  const user = { username: 'admin', name: 'Admin User', role: 'Administrator', email: 'admin@techflow.com' };

  Store.set('documents', docs);
  Store.set('settings', settings);
  Store.set('user', user);
  Store.set('seeded', true);
}

// ── Auth ─────────────────────────────────────────────────────
const Auth = {
  login(username, password, remember) {
    // Demo: any non-empty creds work; password "admin" shown in UI
    if (!username || !password) return false;
    const user = Store.get('user') || { username, name: username, role: 'Admin' };
    Store.set('session', { user, ts: Date.now(), remember });
    return true;
  },
  logout() { Store.del('session'); window.location.href = 'index.html'; },
  isLoggedIn() {
    const s = Store.get('session');
    if (!s) return false;
    if (!s.remember && Date.now() - s.ts > 8 * 60 * 60 * 1000) { Store.del('session'); return false; }
    return true;
  },
  currentUser() { return Store.get('session')?.user || null; },
  requireAuth() {
    if (!this.isLoggedIn()) { window.location.href = 'index.html'; }
  }
};

// ── Theme ─────────────────────────────────────────────────────
const Theme = {
  current() { return Store.get('theme') || 'light'; },
  set(t) {
    Store.set('theme', t);
    document.documentElement.setAttribute('data-theme', t);
  },
  toggle() { this.set(this.current() === 'dark' ? 'light' : 'dark'); },
  init() { this.set(this.current()); }
};

// ── Toast ─────────────────────────────────────────────────────
const Toast = {
  container: null,
  init() {
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      document.body.appendChild(this.container);
    }
  },
  show(type, title, msg, dur = 4000) {
    if (!this.container) this.init();
    const icons = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <span class="toast-icon">${icons[type]||'📢'}</span>
      <div class="toast-body">
        <div class="toast-title">${escHtml(title)}</div>
        ${msg ? `<div class="toast-msg">${escHtml(msg)}</div>` : ''}
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
    this.container.appendChild(el);
    if (dur > 0) setTimeout(() => { el.classList.add('hiding'); setTimeout(() => el.remove(), 300); }, dur);
    return el;
  },
  success(t, m, d) { return this.show('success', t, m, d); },
  error(t, m, d)   { return this.show('error',   t, m, d); },
  warning(t, m, d) { return this.show('warning', t, m, d); },
  info(t, m, d)    { return this.show('info',    t, m, d); }
};

// ── Modal helper ──────────────────────────────────────────────
const Modal = {
  open(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.add('open'); document.body.style.overflow = 'hidden'; }
  },
  close(id) {
    const el = id ? document.getElementById(id) : document.querySelector('.modal-overlay.open');
    if (el) { el.classList.remove('open'); document.body.style.overflow = ''; }
  },
  confirm(title, msg, onConfirm, danger = false) {
    let el = document.getElementById('confirm-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'confirm-modal';
      el.className = 'modal-overlay';
      el.innerHTML = `<div class="modal">
        <div class="modal-header">
          <h3 id="confirm-title"></h3>
          <button class="btn btn-ghost btn-icon btn-sm" onclick="Modal.close('confirm-modal')">✕</button>
        </div>
        <div class="modal-body"><p id="confirm-msg" style="color:var(--text-secondary);font-size:14px;"></p></div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="Modal.close('confirm-modal')">Cancel</button>
          <button id="confirm-ok" class="btn btn-danger">Confirm</button>
        </div>
      </div>`;
      document.body.appendChild(el);
    }
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-msg').textContent = msg;
    const okBtn = document.getElementById('confirm-ok');
    okBtn.className = `btn ${danger ? 'btn-danger' : 'btn-primary'}`;
    okBtn.onclick = () => { Modal.close('confirm-modal'); onConfirm(); };
    this.open('confirm-modal');
  }
};

// ── Documents CRUD ────────────────────────────────────────────
const Docs = {
  all()       { return Store.get('documents') || []; },
  save(docs)  { Store.set('documents', docs); },
  get(id)     { return this.all().find(d => d.id === id); },
  add(doc)    { const docs = this.all(); docs.unshift(doc); this.save(docs); },
  update(id, changes) {
    const docs = this.all();
    const i = docs.findIndex(d => d.id === id);
    if (i > -1) { docs[i] = { ...docs[i], ...changes }; this.save(docs); return docs[i]; }
    return null;
  },
  delete(id) {
    const docs = this.all().filter(d => d.id !== id);
    this.save(docs);
  },
  deleteMany(ids) {
    this.save(this.all().filter(d => !ids.includes(d.id)));
  },
  isDuplicate(invoiceNo, excludeId = null) {
    return this.all().some(d => d.invoiceNo === invoiceNo && d.id !== excludeId);
  },
  stats() {
    const docs = this.all();
    const today = new Date().toISOString().slice(0,10);
    return {
      total: docs.length,
      invoices: docs.filter(d => d.type === 'Invoice').length,
      pos: docs.filter(d => d.type === 'Purchase Order').length,
      dos: docs.filter(d => d.type === 'Delivery Order').length,
      receipts: docs.filter(d => d.type === 'Receipt').length,
      totalAmount: docs.reduce((s, d) => s + (d.total || 0), 0),
      todayCount: docs.filter(d => d.uploadDate === today).length,
      approved: docs.filter(d => d.status === 'Approved').length,
      pending: docs.filter(d => ['Draft','Extracted','Under Review'].includes(d.status)).length
    };
  }
};

// ── Utilities ─────────────────────────────────────────────────
function escHtml(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function fmt(n, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style:'currency', currency, minimumFractionDigits:2 }).format(n || 0);
}

function fmtDate(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' }); }
  catch { return d; }
}

function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff/60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m/60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h/24)}d ago`;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,6);
}

function statusBadge(status) {
  const map = {
    'Draft':        'badge-neutral',
    'Extracted':    'badge-info',
    'Under Review': 'badge-warning',
    'Approved':     'badge-success',
    'Rejected':     'badge-danger'
  };
  return `<span class="badge ${map[status]||'badge-neutral'}">${escHtml(status)}</span>`;
}

function typeBadge(type) {
  const map = {
    'Invoice':        'badge-indigo',
    'Purchase Order': 'badge-warning',
    'Delivery Order': 'badge-info',
    'Receipt':        'badge-neutral'
  };
  return `<span class="badge ${map[type]||'badge-neutral'}">${escHtml(type)}</span>`;
}

function confidenceBadge(score) {
  if (score >= 95) return `<span class="confidence high">●&nbsp;${score}%</span>`;
  if (score >= 80) return `<span class="confidence mid">●&nbsp;${score}%</span>`;
  return `<span class="confidence low">●&nbsp;${score}%</span>`;
}

function typeIcon(type) {
  const m = { 'Invoice':'🧾', 'Purchase Order':'📋', 'Delivery Order':'📦', 'Receipt':'🪙', 'PDF':'📄', 'Image':'🖼️' };
  return m[type] || '📄';
}

function fileIcon(name) {
  if (!name) return '📄';
  const ext = name.split('.').pop().toLowerCase();
  if (ext === 'pdf') return '📄';
  if (['jpg','jpeg','png'].includes(ext)) return '🖼️';
  return '📄';
}

// ── Sidebar toggle ─────────────────────────────────────────
function initSidebarToggle() {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('main-content');
  const toggleBtn = document.getElementById('sidebar-toggle');
  if (!sidebar || !toggleBtn) return;

  const collapsed = Store.get('sidebar_collapsed') || false;
  if (collapsed) { sidebar.classList.add('collapsed'); main?.classList.add('sidebar-collapsed'); }

  toggleBtn.onclick = () => {
    const isC = sidebar.classList.toggle('collapsed');
    main?.classList.toggle('sidebar-collapsed', isC);
    Store.set('sidebar_collapsed', isC);
  };

  // Mobile overlay
  const overlay = document.createElement('div');
  overlay.id = 'sidebar-overlay';
  overlay.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:150;';
  overlay.onclick = () => { sidebar.classList.remove('mobile-open'); overlay.style.display='none'; };
  document.body.appendChild(overlay);

  const mobileToggle = document.getElementById('mobile-nav-toggle');
  if (mobileToggle) {
    mobileToggle.onclick = () => {
      sidebar.classList.toggle('mobile-open');
      overlay.style.display = sidebar.classList.contains('mobile-open') ? 'block' : 'none';
    };
  }
}

// ── Active nav item ───────────────────────────────────────────
function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.nav-item').forEach(a => {
    const href = a.getAttribute('href') || '';
    a.classList.toggle('active', href.includes(page) || (page === 'dashboard.html' && href.includes('dashboard')));
  });
}

// ── Topbar user ───────────────────────────────────────────────
function initTopbar() {
  const user = Auth.currentUser();
  if (!user) return;
  const nameEl = document.getElementById('topbar-username');
  const avatarEl = document.getElementById('topbar-avatar');
  if (nameEl) nameEl.textContent = user.name || user.username;
  if (avatarEl) avatarEl.textContent = (user.name || user.username || 'A')[0].toUpperCase();

  // Sidebar user
  const sName = document.getElementById('sidebar-user-name');
  const sRole = document.getElementById('sidebar-user-role');
  const sAvatar = document.getElementById('sidebar-avatar');
  if (sName) sName.textContent = user.name || user.username;
  if (sRole) sRole.textContent = user.role || 'User';
  if (sAvatar) sAvatar.textContent = (user.name || user.username || 'A')[0].toUpperCase();

  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.onclick = () => {
      Theme.toggle();
      themeBtn.title = Theme.current() === 'dark' ? 'Switch to Light' : 'Switch to Dark';
      themeBtn.querySelector('.theme-icon').textContent = Theme.current() === 'dark' ? '☀️' : '🌙';
    };
    themeBtn.querySelector('.theme-icon').textContent = Theme.current() === 'dark' ? '☀️' : '🌙';
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.onclick = () => Modal.confirm('Sign out', 'Are you sure you want to sign out?', () => Auth.logout());
}

// ── Shared topbar HTML ────────────────────────────────────────
function renderTopbar(pageTitle) {
  return `
  <div class="topbar">
    <button class="topbar-toggle" id="sidebar-toggle" title="Toggle sidebar">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
    </button>
    <div>
      <div class="topbar-title">${pageTitle}</div>
    </div>
    <div class="topbar-right">
      <button class="icon-btn" id="theme-toggle" title="Toggle theme">
        <span class="theme-icon">🌙</span>
      </button>
      <button class="icon-btn" title="Notifications" onclick="Toast.info('Notifications','No new notifications')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        <span class="badge-dot"></span>
      </button>
      <div style="display:flex;align-items:center;gap:8px;padding:4px 10px;border:1px solid var(--border);border-radius:var(--r-md);cursor:pointer;background:var(--bg-surface);">
        <div class="user-avatar" id="topbar-avatar" style="width:26px;height:26px;font-size:11px;">A</div>
        <span style="font-size:13px;font-weight:600;" id="topbar-username">Admin</span>
      </div>
      <button class="btn btn-ghost btn-sm" id="logout-btn" title="Sign out">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      </button>
    </div>
  </div>`;
}

// ── Shared sidebar HTML ───────────────────────────────────────
function renderSidebar() {
  return `
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-logo">
      <div class="sidebar-logo-icon">📄</div>
      <div class="sidebar-logo-text">
        <span>Invoice Extractor</span>
        <span>Pro</span>
      </div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section-label">Main</div>
      <a class="nav-item" href="dashboard.html">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        <span>Dashboard</span>
      </a>
      <a class="nav-item" href="upload.html">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        <span>Upload Center</span>
      </a>
      <a class="nav-item" href="extraction.html">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <span>Extraction</span>
      </a>
      <div class="nav-section-label">Data</div>
      <a class="nav-item" href="documents.html">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span>Documents</span>
      </a>
      <a class="nav-item" href="reports.html">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
        <span>Reports</span>
      </a>
      <div class="nav-section-label">System</div>
      <a class="nav-item" href="settings.html">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        <span>Settings</span>
      </a>
    </nav>
    <div class="sidebar-footer">
      <div class="user-card">
        <div class="user-avatar" id="sidebar-avatar">A</div>
        <div class="user-info">
          <div class="user-name" id="sidebar-user-name">Admin User</div>
          <div class="user-role" id="sidebar-user-role">Administrator</div>
        </div>
      </div>
    </div>
  </aside>`;
}

// ── App init (called on each page) ───────────────────────────
function initApp(pageTitle) {
  seedData();
  Theme.init();
  Toast.init();
  // Inject layout if a #app root exists
  const app = document.getElementById('app');
  if (app) {
    app.innerHTML = `
    ${renderSidebar()}
    <div class="main-content" id="main-content">
      ${renderTopbar(pageTitle)}
      <div class="page-content" id="page-content"></div>
    </div>`;
    initSidebarToggle();
    initTopbar();
    setActiveNav();
  }
}

// ── CSV export ─────────────────────────────────────────────────
function exportCSV(data, filename) {
  if (!data.length) { Toast.warning('Nothing to export', 'No records selected.'); return; }
  const headers = Object.keys(data[0]);
  const rows = [headers, ...data.map(r => headers.map(h => `"${String(r[h]??'').replace(/"/g,'""')}"`))];
  const csv = rows.map(r => r.join(',')).join('\n');
  downloadBlob(new Blob([csv], { type:'text/csv' }), filename || 'export.csv');
  Toast.success('CSV exported', `${data.length} records saved.`);
}

function exportJSON(data, filename) {
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type:'application/json' }), filename || 'export.json');
  Toast.success('JSON exported', 'Backup saved successfully.');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

// ── File validation ────────────────────────────────────────────
function validateFile(file) {
  if (!ALLOWED.includes(file.type)) {
    return `"${file.name}" is not a supported file type. Use PDF, JPG, or PNG.`;
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    return `"${file.name}" exceeds the ${MAX_FILE_MB}MB size limit.`;
  }
  return null;
}

// ── Smart classification ───────────────────────────────────────
function classifyDocument(text) {
  const t = (text || '').toLowerCase();
  if (/\bdelivery order\b|\bdo[ -]?\d|\bdelivery note\b/i.test(t)) return 'Delivery Order';
  if (/\bpurchase order\b|\bpo[ -]?\d|\bproc[u]?rement/i.test(t)) return 'Purchase Order';
  if (/\breceipt\b|\breceived\b|\bpayment receipt\b/i.test(t)) return 'Receipt';
  if (/\binvoice\b|\binv[ -]?\d|\bbill\b/i.test(t)) return 'Invoice';
  return 'Invoice'; // default
}

// ── OCR extraction helper (regex-based on OCR text) ───────────
function extractFromText(text) {
  const get = (patterns) => {
    for (const p of patterns) {
      const m = text.match(p);
      if (m && m[1]) return m[1].trim();
    }
    return '';
  };

  return {
    invoiceNo: get([/invoice\s*#?\s*:?\s*([A-Z0-9\-\/]+)/i, /inv\s*no\.?\s*:?\s*([A-Z0-9\-\/]+)/i]),
    invoiceDate: get([/invoice\s*date\s*:?\s*([\d\/\-\.]+)/i, /date\s*:?\s*([\d\/\-\.]+)/i]),
    dueDate: get([/due\s*date\s*:?\s*([\d\/\-\.]+)/i, /payment\s*due\s*:?\s*([\d\/\-\.]+)/i]),
    poNo: get([/p\.?o\.?\s*#?\s*:?\s*([A-Z0-9\-\/]+)/i, /purchase\s*order\s*#?\s*:?\s*([A-Z0-9\-\/]+)/i]),
    supplier: get([/from\s*:?\s*([^\n]+)/i, /vendor\s*:?\s*([^\n]+)/i, /supplier\s*:?\s*([^\n]+)/i]),
    customer: get([/bill\s*to\s*:?\s*([^\n]+)/i, /customer\s*:?\s*([^\n]+)/i, /to\s*:?\s*([^\n]+)/i]),
    taxRegNo: get([/tax\s*reg\s*#?\s*:?\s*([A-Z0-9\-]+)/i, /gst\s*#?\s*:?\s*([A-Z0-9\-]+)/i, /vat\s*#?\s*:?\s*([A-Z0-9\-]+)/i]),
    paymentTerms: get([/payment\s*terms?\s*:?\s*([^\n]+)/i, /terms?\s*:?\s*([^\n]+)/i]),
    currency: get([/(USD|EUR|GBP|MYR|SGD|AUD)/i]) || 'USD',
    subtotal: parseFloat(get([/sub[\s-]?total\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i])?.replace(/,/g,'')) || 0,
    tax: parseFloat(get([/tax\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i, /gst\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i])?.replace(/,/g,'')) || 0,
    discount: parseFloat(get([/discount\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i])?.replace(/,/g,'')) || 0,
    shipping: parseFloat(get([/shipping\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i, /freight\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i])?.replace(/,/g,'')) || 0,
    total: parseFloat(get([/total\s+amount\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i, /amount\s*due\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i, /total\s*:?\s*[\$£€]?([\d,]+\.?\d*)/i])?.replace(/,/g,'')) || 0
  };
}

// ── Generate confidence ────────────────────────────────────────
function calcConfidence(fields) {
  const required = ['invoiceNo','invoiceDate','supplier','total'];
  let filled = 0;
  for (const k of required) { if (fields[k]) filled++; }
  const base = Math.round((filled / required.length) * 60 + 30);
  return Math.min(99, base + Math.floor(Math.random() * 10));
}
