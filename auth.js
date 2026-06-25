// =============================================
// PawHaven – auth.js
// Handles Login, Signup, Logout
// Uses Fetch API to POST to PHP pages (same pattern as CSC 392)
// =============================================

/* ======= SWITCH TABS ======= */
function switchTab(tab) {
  document.getElementById('login-form').classList.toggle('hidden', tab !== 'login');
  document.getElementById('signup-form').classList.toggle('hidden', tab !== 'signup');
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
}

/* ======= TOGGLE PASSWORD VISIBILITY ======= */
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁️';
  }
}

/* ======= SIGNUP =======
   Sends POST request to signup.php
   Same Fetch API pattern as CSC 392 subscribe.php
======= */
function signupUser() {
  const firstname = document.getElementById('signup-firstname').value.trim();
  const lastname  = document.getElementById('signup-lastname').value.trim();
  const email     = document.getElementById('signup-email').value.trim();
  const phone     = document.getElementById('signup-phone').value.trim();
  const password  = document.getElementById('signup-password').value;
  const confirm   = document.getElementById('signup-confirm').value;
  const msgEl     = document.getElementById('signup-message');

  if (!firstname || !lastname || !email || !phone || !password || !confirm) {
    showMessage(msgEl, 'error', '⚠️ Please fill in all fields.');
    return;
  }
  if (!isValidEmail(email)) {
    showMessage(msgEl, 'error', '⚠️ Please enter a valid email address.');
    return;
  }
  if (password.length < 6) {
    showMessage(msgEl, 'error', '⚠️ Password must be at least 6 characters.');
    return;
  }
  if (password !== confirm) {
    showMessage(msgEl, 'error', '⚠️ Passwords do not match.');
    return;
  }

  showMessage(msgEl, 'info', '⏳ Creating your account...');

  fetch('api/signup.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstname, lastname, email, phone, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      // Store user session in localStorage (demo mode)
      saveSession(data.user);
      showMessage(msgEl, 'success', '✅ Account created! Redirecting...');
      setTimeout(() => window.location.href = 'index.html', 1500);
    } else {
      showMessage(msgEl, 'error', '❌ ' + (data.message || 'Signup failed.'));
    }
  })
  .catch(() => {
    // Demo mode fallback (no live server)
    const users = JSON.parse(localStorage.getItem('pawhaven_users') || '[]');
    if (users.find(u => u.email === email)) {
      showMessage(msgEl, 'error', '❌ An account with this email already exists.');
      return;
    }
    const user = { id: Date.now(), firstname, lastname, email, phone };
    users.push({ ...user, password }); // In real PHP, password is hashed
    localStorage.setItem('pawhaven_users', JSON.stringify(users));
    saveSession(user);
    showMessage(msgEl, 'success', '✅ Account created! Redirecting... (Demo mode)');
    setTimeout(() => window.location.href = 'index.html', 1500);
  });
}

/* ======= LOGIN =======
   Sends POST request to login.php
======= */
function loginUser() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const msgEl    = document.getElementById('login-message');

  if (!email || !password) {
    showMessage(msgEl, 'error', '⚠️ Please enter your email and password.');
    return;
  }

  showMessage(msgEl, 'info', '⏳ Logging in...');

  fetch('api/login.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      saveSession(data.user);
      showMessage(msgEl, 'success', '✅ Login successful! Redirecting...');
      setTimeout(() => window.location.href = 'index.html', 1200);
    } else {
      showMessage(msgEl, 'error', '❌ ' + (data.message || 'Invalid email or password.'));
    }
  })
  .catch(() => {
    // Demo mode fallback
    const users = JSON.parse(localStorage.getItem('pawhaven_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      const { password: _, ...safeUser } = user;
      saveSession(safeUser);
      showMessage(msgEl, 'success', '✅ Login successful! Redirecting... (Demo mode)');
      setTimeout(() => window.location.href = 'index.html', 1200);
    } else {
      showMessage(msgEl, 'error', '❌ Invalid email or password.');
    }
  });
}

/* ======= LOGOUT =======
   Clears session and redirects to login page
======= */
function logoutUser() {
  fetch('api/logout.php', { method: 'POST' })
  .catch(() => {}) // fails silently if no server
  .finally(() => {
    localStorage.removeItem('pawhaven_session');
    window.location.href = 'login.html';
  });
}

/* ======= SESSION HELPERS ======= */
function saveSession(user) {
  localStorage.setItem('pawhaven_session', JSON.stringify(user));
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem('pawhaven_session'));
  } catch {
    return null;
  }
}

function requireLogin() {
  const user = getSession();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

/* ======= HELPERS ======= */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showMessage(el, type, text) {
  el.className = `message ${type}`;
  el.textContent = text;
  el.classList.remove('hidden');
}

/* ======= PAGE INIT =======
   On login.html: redirect to home if already logged in
   On index.html: show user info in navbar or redirect to login
======= */
window.addEventListener('DOMContentLoaded', () => {
  const isLoginPage = document.getElementById('login-form') !== null;
  const isMainPage  = document.getElementById('nav-user') !== null;

  if (isLoginPage) {
    // Already logged in → go home
    if (getSession()) window.location.href = 'index.html';

  } else if (isMainPage) {
    // Main app pages — require login
    const user = getSession();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }
    // Inject user greeting + logout button into navbar
    const navUser = document.getElementById('nav-user');
    navUser.innerHTML = `
      <span class="nav-greeting">👋 Hi, <strong>${user.firstname}</strong></span>
      <button class="btn-logout" onclick="logoutUser()">Logout</button>
    `;
    // Pre-fill appointment email field with logged-in user's email
    const emailField = document.getElementById('email');
    const searchField = document.getElementById('search-email');
    if (emailField) emailField.value = user.email;
    if (searchField) searchField.value = user.email;
  }
});
