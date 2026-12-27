// QueueShare demo-only authentication (no Firebase or backend required).
// Accounts are stored in this browser's localStorage. This is NOT production security.
(() => {
  const $ = (s) => document.querySelector(s);
  const authScreen = $('#authScreen');
  const appShell = $('#appShell');
  const form = $('#authForm');
  const message = $('#authMessage');
  const USERS_KEY = 'qs_demo_users';
  const LOCAL_SESSION = 'qs_demo_logged_in';
  const TEMP_SESSION = 'qs_demo_session';
  let mode = 'login';
  let appLoaded = false;

  const readUsers = () => {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
    catch { return []; }
  };
  const writeUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));
  const say = (text, kind = 'error') => { message.textContent = text; message.className = `auth-message ${kind}`; };
  const setBusy = (busy) => {
    $('#authSubmit').disabled = busy;
    $('#authSubmit').textContent = busy ? 'Please wait…' : (mode === 'login' ? 'Sign in →' : 'Create account →');
  };
  const setMode = (next) => {
    mode = next;
    const signup = mode === 'signup';
    $('#authTitle').textContent = signup ? 'Create your account' : 'Welcome back';
    $('#authSubtitle').textContent = signup ? 'Join QueueShare and make every visit easier.' : 'Sign in to manage your QueueShare tokens.';
    $('#authNameWrap').classList.toggle('is-hidden', !signup);
    $('#authName').required = signup;
    $('#authPassword').autocomplete = signup ? 'new-password' : 'current-password';
    $('#authSubmit').textContent = signup ? 'Create account →' : 'Sign in →';
    $('#authSwitchText').innerHTML = signup
      ? 'Already have an account? <button type="button" id="switchAuthMode">Sign in</button>'
      : 'New to QueueShare? <button type="button" id="switchAuthMode">Create an account</button>';
    $('#forgotPassword').hidden = signup;
    say('');
    $('#switchAuthMode').addEventListener('click', () => setMode(signup ? 'login' : 'signup'));
  };
  async function hashPassword(password) {
    // Hashing is only a small demo safeguard; client-side storage is not secure authentication.
    if (window.crypto?.subtle && window.TextEncoder) {
      const bytes = new TextEncoder().encode(password);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return btoa(unescape(encodeURIComponent(password)));
  }
  function loadDashboard(user) {
    authScreen.hidden = true;
    appShell.hidden = false;
    const name = user.name || user.email.split('@')[0] || 'QueueShare user';
    localStorage.setItem('qs_profile', JSON.stringify({ name, email: user.email, phone: '' }));
    if (!appLoaded) {
      appLoaded = true;
      const script = document.createElement('script');
      script.src = 'app.js';
      script.onerror = () => { appLoaded = false; alert('Dashboard could not load. Refresh and try again.'); };
      document.body.appendChild(script);
    } else {
      ['#welcomeName', '#sideUser', '#topUser', '#profileName'].forEach(sel => {
        const el = $(sel); if (el) el.textContent = name;
      });
      const email = $('#profileEmail'); if (email) email.textContent = user.email;
      const initial = name.trim().charAt(0).toUpperCase() || 'Q';
      document.querySelectorAll('.avatar').forEach(el => { if (el.textContent.length <= 2) el.textContent = initial; });
    }
  }
  function showLogin() { appShell.hidden = true; authScreen.hidden = false; setMode('login'); }
  function currentUser() {
    const id = localStorage.getItem(LOCAL_SESSION) || sessionStorage.getItem(TEMP_SESSION);
    return id ? readUsers().find(u => u.id === id) : null;
  }
  function saveSession(user, remember) {
    localStorage.removeItem(LOCAL_SESSION);
    sessionStorage.removeItem(TEMP_SESSION);
    (remember ? localStorage : sessionStorage).setItem(remember ? LOCAL_SESSION : TEMP_SESSION, user.id);
  }

  $('#togglePassword').addEventListener('click', () => {
    const input = $('#authPassword'); const visible = input.type === 'text';
    input.type = visible ? 'password' : 'text'; $('#togglePassword').textContent = visible ? 'Show' : 'Hide';
  });
  $('#switchAuthMode').addEventListener('click', () => setMode('signup'));
  $('#forgotPassword').addEventListener('click', () => {
    say('Demo version: password reset emails need a backend service such as Firebase. For this demo, create a new account with a different email if you forget the password.', 'info');
  });
  $('#logoutBtn').addEventListener('click', () => {
    localStorage.removeItem(LOCAL_SESSION); sessionStorage.removeItem(TEMP_SESSION); showLogin();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = $('#authEmail').value.trim().toLowerCase();
    const password = $('#authPassword').value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say('Please enter a valid email address.');
    if (password.length < 6) return say('Password must contain at least 6 characters.');
    setBusy(true);
    try {
      const users = readUsers();
      const passwordHash = await hashPassword(password);
      let user;
      if (mode === 'signup') {
        const name = $('#authName').value.trim();
        if (name.length < 2) throw new Error('Please enter your full name.');
        if (users.some(u => u.email === email)) throw new Error('This email already has an account. Please sign in.');
        user = { id: (window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`), name, email, passwordHash };
        users.push(user); writeUsers(users);
      } else {
        user = users.find(u => u.email === email && u.passwordHash === passwordHash);
        if (!user) throw new Error('Incorrect email or password. If you are new, create an account first.');
      }
      saveSession(user, $('#rememberMe').checked);
      say('Login successful!', 'success');
      loadDashboard(user);
    } catch (error) { say(error.message || 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  });

  setMode('login');
  const user = currentUser();
  if (user) loadDashboard(user); else showLogin();
})();
