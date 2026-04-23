/**
 * CustomerPortal – app.js
 * PBL Assignment: User Registration & Login Flow
 * US_UI_001 (Registration) + US_UI_002 (Login)
 */

'use strict';

/* ============================================================
   STORAGE  – simple in-memory "database" using localStorage
   ============================================================ */
const DB_KEY = 'cp_users';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(DB_KEY)) || []; }
  catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem(DB_KEY, JSON.stringify(users));
}
function findUserByEmail(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}
function registerUser(user) {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}

/* ============================================================
   BACKGROUND PARTICLES
   ============================================================ */
(function initParticles() {
  const container = document.getElementById('bgParticles');
  const colors = ['#6366f1','#8b5cf6','#06b6d4','#f59e0b','#10b981'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size   = Math.random() * 6 + 2;
    const left   = Math.random() * 100;
    const delay  = Math.random() * 12;
    const dur    = Math.random() * 14 + 10;
    const color  = colors[Math.floor(Math.random() * colors.length)];
    Object.assign(p.style, {
      width:  size + 'px',
      height: size + 'px',
      left:   left + '%',
      bottom: '-10px',
      background: color,
      animationDelay:    delay + 's',
      animationDuration: dur   + 's',
    });
    container.appendChild(p);
  }
})();

/* ============================================================
   TAB SWITCHING
   ============================================================ */
function switchTab(tab) {
  const loginPanel    = document.getElementById('panel-login');
  const registerPanel = document.getElementById('panel-register');
  const loginBtn      = document.getElementById('tab-login');
  const registerBtn   = document.getElementById('tab-register');
  const indicator     = document.getElementById('tabIndicator');

  if (tab === 'login') {
    loginPanel.classList.add('active');
    registerPanel.classList.remove('active');
    loginBtn.classList.add('active');
    registerBtn.classList.remove('active');
    loginBtn.setAttribute('aria-selected', 'true');
    registerBtn.setAttribute('aria-selected', 'false');
    indicator.classList.remove('on-register');
  } else {
    registerPanel.classList.add('active');
    loginPanel.classList.remove('active');
    registerBtn.classList.add('active');
    loginBtn.classList.remove('active');
    registerBtn.setAttribute('aria-selected', 'true');
    loginBtn.setAttribute('aria-selected', 'false');
    indicator.classList.add('on-register');
  }

  // Reset forms when switching
  clearFormState('loginForm');
  clearFormState('registerForm');
}

/* ============================================================
   TOGGLE PASSWORD VISIBILITY
   ============================================================ */
function togglePassword(inputId, btnId) {
  const input = document.getElementById(inputId);
  const btn   = document.getElementById(btnId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.setAttribute('aria-label', 'Hide password');
    btn.style.color = 'var(--clr-primary)';
  } else {
    input.type = 'password';
    btn.setAttribute('aria-label', 'Show password');
    btn.style.color = '';
  }
}

/* ============================================================
   VALIDATION HELPERS
   ============================================================ */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_RE = /^\d{10}$/;  // exactly 10 digits

function setFieldState(groupId, inputEl, errorId, statusId, isValid, message) {
  const errorEl  = document.getElementById(errorId);
  const statusEl = document.getElementById(statusId);

  // Input class
  inputEl.classList.toggle('is-valid',   isValid === true);
  inputEl.classList.toggle('is-invalid', isValid === false);

  // Status icon
  if (statusId) {
    if (isValid === true)  statusEl.textContent = '✓';
    else if (isValid === false) statusEl.textContent = '✕';
    else statusEl.textContent = '';
  }

  // Error message
  if (!isValid && message) {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
  } else {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }
}

function clearFormState(formId) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.querySelectorAll('.field-input').forEach(inp => {
    inp.classList.remove('is-valid','is-invalid');
    if (inp.type === 'password') inp.type = 'password';
  });
  form.querySelectorAll('.field-error').forEach(el => {
    el.textContent = ''; el.classList.remove('visible');
  });
  form.querySelectorAll('.input-suffix').forEach(el => el.textContent = '');
  // Reset strength
  const fill  = document.getElementById('strengthFill');
  const label = document.getElementById('strengthLabel');
  if (fill)  { fill.style.width = '0'; fill.style.background = ''; }
  if (label) label.textContent = '';
  form.reset();
}

/* ============================================================
   PASSWORD STRENGTH
   ============================================================ */
document.getElementById('rg-password').addEventListener('input', function () {
  const val   = this.value;
  const fill  = document.getElementById('strengthFill');
  const label = document.getElementById('strengthLabel');
  let score = 0;
  if (val.length >= 6)  score++;
  if (val.length >= 10) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/\d/.test(val))    score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;

  const levels = [
    { label: '', color: '', w: '0%' },
    { label: 'Weak', color: '#ef4444', w: '20%' },
    { label: 'Weak', color: '#ef4444', w: '40%' },
    { label: 'Fair', color: '#f59e0b', w: '60%' },
    { label: 'Strong', color: '#10b981', w: '80%' },
    { label: 'Very Strong', color: '#059669', w: '100%' },
  ];
  const lv = levels[score] || levels[0];
  fill.style.width      = lv.w;
  fill.style.background = lv.color;
  label.textContent     = val.length ? lv.label : '';
  label.style.color     = lv.color;
});

/* Block non-numeric input on contact field */
document.getElementById('rg-contact').addEventListener('keypress', function (e) {
  if (!/\d/.test(e.key)) e.preventDefault();
});
document.getElementById('rg-contact').addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '');
});

/* ============================================================
   REGISTRATION FORM  – US_UI_001
   ============================================================ */
document.getElementById('registerForm').addEventListener('submit', function (e) {
  e.preventDefault();
  let valid = true;

  const name    = document.getElementById('rg-name').value.trim();
  const email   = document.getElementById('rg-email').value.trim();
  const pw      = document.getElementById('rg-password').value;
  const contact = document.getElementById('rg-contact').value.trim();
  const terms   = document.getElementById('agreeTerms').checked;

  // --- Name ---
  if (!name) {
    setFieldState('rg-name-group', document.getElementById('rg-name'),
      'rg-name-error', 'rg-name-status', false, 'Customer Name is mandatory.');
    valid = false;
  } else {
    setFieldState('rg-name-group', document.getElementById('rg-name'),
      'rg-name-error', 'rg-name-status', true, '');
  }

  // --- Email ---
  if (!email) {
    setFieldState('rg-email-group', document.getElementById('rg-email'),
      'rg-email-error', 'rg-email-status', false, 'Email ID is mandatory.');
    valid = false;
  } else if (!EMAIL_RE.test(email)) {
    setFieldState('rg-email-group', document.getElementById('rg-email'),
      'rg-email-error', 'rg-email-status', false, 'Please enter a valid email address.');
    valid = false;
  } else if (findUserByEmail(email)) {
    setFieldState('rg-email-group', document.getElementById('rg-email'),
      'rg-email-error', 'rg-email-status', false, 'This email is already registered.');
    valid = false;
  } else {
    setFieldState('rg-email-group', document.getElementById('rg-email'),
      'rg-email-error', 'rg-email-status', true, '');
  }

  // --- Password ---
  if (!pw) {
    setFieldState('rg-pw-group', document.getElementById('rg-password'),
      'rg-pw-error', null, false, 'Password is mandatory.');
    valid = false;
  } else if (pw.length < 6) {
    setFieldState('rg-pw-group', document.getElementById('rg-password'),
      'rg-pw-error', null, false, 'Password must be at least 6 characters.');
    valid = false;
  } else {
    setFieldState('rg-pw-group', document.getElementById('rg-password'),
      'rg-pw-error', null, true, '');
  }

  // --- Contact Registration Number – US_UI_001 ---
  if (!contact) {
    setFieldState('rg-contact-group', document.getElementById('rg-contact'),
      'rg-contact-error', 'rg-contact-status', false, 'Contact Registration Number is mandatory.');
    valid = false;
  } else if (!CONTACT_RE.test(contact)) {
    // Exact error message from assignment: "ID not valid"
    setFieldState('rg-contact-group', document.getElementById('rg-contact'),
      'rg-contact-error', 'rg-contact-status', false, 'ID not valid');
    valid = false;
  } else {
    setFieldState('rg-contact-group', document.getElementById('rg-contact'),
      'rg-contact-error', 'rg-contact-status', true, '');
  }

  // --- Terms ---
  const termsErrorEl = document.getElementById('rg-terms-error');
  if (!terms) {
    termsErrorEl.textContent = 'You must agree to the Terms & Conditions.';
    termsErrorEl.classList.add('visible');
    valid = false;
  } else {
    termsErrorEl.textContent = '';
    termsErrorEl.classList.remove('visible');
  }

  if (!valid) {
    showToast('Please fix the errors highlighted above.', 'error');
    return;
  }

  // All valid → simulate async save
  const btn    = document.getElementById('registerBtn');
  const text   = document.getElementById('registerBtn').querySelector('.btn-text');
  const loader = document.getElementById('registerLoader');
  btn.disabled = true;
  text.classList.add('hidden');
  loader.classList.remove('hidden');

  setTimeout(() => {
    registerUser({ name, email, password: pw, contact, createdAt: new Date().toISOString() });
    btn.disabled = false;
    text.classList.remove('hidden');
    loader.classList.add('hidden');
    showSuccessOverlay(name, email);
    showToast(`Account created for ${name}!`, 'success');
  }, 1200);
});

/* ============================================================
   LOGIN FORM  – US_UI_002
   ============================================================ */
document.getElementById('loginForm').addEventListener('submit', function (e) {
  e.preventDefault();
  let valid = true;

  const email = document.getElementById('lg-email').value.trim();
  const pw    = document.getElementById('lg-password').value;

  // Email
  if (!email) {
    setFieldState('lg-email-group', document.getElementById('lg-email'),
      'lg-email-error', 'lg-email-status', false, 'Email / Login ID is mandatory.');
    valid = false;
  } else if (!EMAIL_RE.test(email)) {
    setFieldState('lg-email-group', document.getElementById('lg-email'),
      'lg-email-error', 'lg-email-status', false, 'Please enter a valid email address.');
    valid = false;
  } else {
    setFieldState('lg-email-group', document.getElementById('lg-email'),
      'lg-email-error', 'lg-email-status', true, '');
  }

  // Password
  if (!pw) {
    setFieldState('lg-pw-group', document.getElementById('lg-password'),
      'lg-pw-error', null, false, 'Password is mandatory.');
    valid = false;
  } else {
    setFieldState('lg-pw-group', document.getElementById('lg-password'),
      'lg-pw-error', null, true, '');
  }

  if (!valid) return;

  // Credential check
  const btn    = document.getElementById('loginBtn');
  const text   = btn.querySelector('.btn-text');
  const loader = document.getElementById('loginLoader');
  btn.disabled = true;
  text.classList.add('hidden');
  loader.classList.remove('hidden');

  setTimeout(() => {
    btn.disabled = false;
    text.classList.remove('hidden');
    loader.classList.add('hidden');

    const user = findUserByEmail(email);
    if (!user || user.password !== pw) {
      setFieldState('lg-pw-group', document.getElementById('lg-password'),
        'lg-pw-error', null, false, 'Invalid credentials. Please try again.');
      setFieldState('lg-email-group', document.getElementById('lg-email'),
        'lg-email-error', 'lg-email-status', false, '');
      showToast('Login failed. Check your credentials.', 'error');
    } else {
      showToast(`Welcome back, ${user.name}!`, 'success');
      showDashboard(user);
    }
  }, 1000);
});

/* ============================================================
   OVERLAYS
   ============================================================ */
function showSuccessOverlay(name, email) {
  document.getElementById('overlayBody').textContent =
    `Welcome, ${name}! Your account (${email}) has been created. Please sign in.`;
  const ov = document.getElementById('successOverlay');
  ov.classList.add('visible');
  ov.setAttribute('aria-hidden','false');
}

function closeOverlay() {
  const ov = document.getElementById('successOverlay');
  ov.classList.remove('visible');
  ov.setAttribute('aria-hidden','true');
  clearFormState('registerForm');
  switchTab('login');
}

function showDashboard(user) {
  const initials = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
  document.getElementById('dashAvatar').textContent = initials;
  document.getElementById('dashName').textContent   = user.name;
  const ov = document.getElementById('dashboardOverlay');
  ov.classList.add('visible');
  ov.setAttribute('aria-hidden','false');
}

function logout() {
  const ov = document.getElementById('dashboardOverlay');
  ov.classList.remove('visible');
  ov.setAttribute('aria-hidden','true');
  clearFormState('loginForm');
  showToast('You have been logged out.', 'info');
}

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
const TOAST_ICONS = { success: '✅', error: '❌', info: 'ℹ️' };

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast     = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${TOAST_ICONS[type] || '💬'}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}

/* ============================================================
   REAL-TIME LIVE VALIDATION (blur events)
   ============================================================ */
// Register – name
document.getElementById('rg-name').addEventListener('blur', function () {
  if (this.value.trim()) {
    setFieldState('rg-name-group', this, 'rg-name-error', 'rg-name-status', true, '');
  }
});

// Register – email
document.getElementById('rg-email').addEventListener('blur', function () {
  const v = this.value.trim();
  if (!v) return;
  if (!EMAIL_RE.test(v)) {
    setFieldState('rg-email-group', this, 'rg-email-error', 'rg-email-status', false, 'Please enter a valid email address.');
  } else if (findUserByEmail(v)) {
    setFieldState('rg-email-group', this, 'rg-email-error', 'rg-email-status', false, 'This email is already registered.');
  } else {
    setFieldState('rg-email-group', this, 'rg-email-error', 'rg-email-status', true, '');
  }
});

// Register – contact (real-time)
document.getElementById('rg-contact').addEventListener('input', function () {
  const v = this.value;
  if (!v) {
    setFieldState('rg-contact-group', this, 'rg-contact-error', 'rg-contact-status', null, '');
    return;
  }
  if (!/^\d+$/.test(v)) {
    setFieldState('rg-contact-group', this, 'rg-contact-error', 'rg-contact-status', false,
      'ID not valid');             // Assignment-specified error text
  } else if (v.length < 10) {
    setFieldState('rg-contact-group', this, 'rg-contact-error', 'rg-contact-status', null, '');
    document.getElementById('rg-contact-status').textContent = '';
  } else if (v.length === 10) {
    setFieldState('rg-contact-group', this, 'rg-contact-error', 'rg-contact-status', true, '');
  } else {
    setFieldState('rg-contact-group', this, 'rg-contact-error', 'rg-contact-status', false,
      'ID not valid');
  }
});

// Login – email live check
document.getElementById('lg-email').addEventListener('blur', function () {
  const v = this.value.trim();
  if (!v) return;
  if (!EMAIL_RE.test(v)) {
    setFieldState('lg-email-group', this, 'lg-email-error', 'lg-email-status', false, 'Please enter a valid email address.');
  } else {
    setFieldState('lg-email-group', this, 'lg-email-error', 'lg-email-status', true, '');
  }
});

/* ============================================================
   CLOSE OVERLAYS ON BACKDROP CLICK
   ============================================================ */
document.getElementById('successOverlay').addEventListener('click', function (e) {
  if (e.target === this) closeOverlay();
});
document.getElementById('dashboardOverlay').addEventListener('click', function (e) {
  if (e.target === this) logout();
});

/* ============================================================
   KEYBOARD ACCESSIBILITY – ESC closes overlays
   ============================================================ */
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    const succOv = document.getElementById('successOverlay');
    const dashOv = document.getElementById('dashboardOverlay');
    if (succOv.classList.contains('visible')) closeOverlay();
    if (dashOv.classList.contains('visible')) logout();
  }
});
