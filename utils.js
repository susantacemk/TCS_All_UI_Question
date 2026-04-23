/**
 * utils.js – Shared Session Storage Utilities
 * Vehicle Insurance Portal
 */
'use strict';

/* -------- Admin Default Credentials -------- */
const ADMIN_CREDS = { userId: 'ADMIN001', password: 'Admin@123' };

/* -------- Session Storage Keys -------- */
const KEYS = {
  underwriters : 'vip_underwriters',
  policies     : 'vip_policies',
  currentUser  : 'vip_current_user',
  role         : 'vip_role'
};

/* -------- Generic Storage Helpers -------- */
function getAll(key)       { try { return JSON.parse(sessionStorage.getItem(key)) || []; } catch { return []; } }
function saveAll(key, arr) { sessionStorage.setItem(key, JSON.stringify(arr)); }

/* -------- Underwriter CRUD -------- */
function getUnderwriters()        { return getAll(KEYS.underwriters); }
function saveUnderwriters(data)   { saveAll(KEYS.underwriters, data); }

function findUnderwriterById(id)  {
  return getUnderwriters().find(u => u.id.toLowerCase() === id.toLowerCase()) || null;
}
function addUnderwriter(uw) {
  const list = getUnderwriters();
  list.push(uw);
  saveUnderwriters(list);
}
function updateUnderwriterPassword(id, newPw) {
  const list = getUnderwriters().map(u =>
    u.id.toLowerCase() === id.toLowerCase() ? { ...u, password: newPw } : u
  );
  saveUnderwriters(list);
}
function deleteUnderwriter(id) {
  saveUnderwriters(getUnderwriters().filter(u => u.id.toLowerCase() !== id.toLowerCase()));
}

/* -------- Policy CRUD -------- */
function getPolicies()       { return getAll(KEYS.policies); }
function savePolicies(data)  { saveAll(KEYS.policies, data); }
function addPolicy(p)        { const list = getPolicies(); list.push(p); savePolicies(list); }

/* -------- Auth Helpers -------- */
function setSession(user, role) {
  sessionStorage.setItem(KEYS.currentUser, JSON.stringify(user));
  sessionStorage.setItem(KEYS.role, role);
}
function getCurrentUser() { try { return JSON.parse(sessionStorage.getItem(KEYS.currentUser)); } catch { return null; } }
function getRole()        { return sessionStorage.getItem(KEYS.role); }
function logout()         { sessionStorage.removeItem(KEYS.currentUser); sessionStorage.removeItem(KEYS.role); window.location.href = 'index.html'; }

function requireAuth(expectedRole) {
  if (!getCurrentUser() || getRole() !== expectedRole) window.location.href = 'index.html';
}

/* -------- Generators / Validators -------- */
function generateUnderwriterId() {
  const existing = getUnderwriters();
  const max = existing.reduce((m, u) => { const n = parseInt(u.id.replace('UW','')); return n > m ? n : m; }, 0);
  return 'UW' + String(max + 1).padStart(3, '0');
}

/** Alphanumeric + at least one special char + min 6 chars */
function validatePassword(pw) {
  return /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+\[\]{};:'",.<>/?\\|`~]).{6,}$/.test(pw);
}

/* -------- Toast -------- */
function showToast(msg, type = 'info') {
  let container = document.getElementById('toastBox');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastBox';
    container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:10px;pointer-events:none;';
    document.body.appendChild(container);
  }
  const icons = { success:'✅', error:'❌', info:'ℹ️', warning:'⚠️' };
  const colors = { success:'#10b981', error:'#ef4444', info:'#6366f1', warning:'#f59e0b' };
  const t = document.createElement('div');
  t.style.cssText = `min-width:260px;max-width:360px;padding:12px 18px;border-radius:12px;
    background:#1a1d2e;border:1px solid rgba(255,255,255,0.08);border-left:3px solid ${colors[type]||colors.info};
    color:#e8e9f3;font-size:0.875rem;font-weight:500;box-shadow:0 16px 48px rgba(0,0,0,0.5);
    pointer-events:all;display:flex;align-items:center;gap:10px;
    animation:toastIn 0.3s cubic-bezier(0.16,1,0.3,1) both;font-family:'Inter',sans-serif;`;
  t.innerHTML = `<span>${icons[type]||'💬'}</span><span>${msg}</span>`;
  container.appendChild(t);
  setTimeout(() => { t.style.opacity='0'; t.style.transform='translateX(30px)'; t.style.transition='all 0.25s ease'; setTimeout(()=>t.remove(),260); }, 3200);
}
