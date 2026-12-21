const Auth = (function () {
  const SESSION_KEY = 'miniShop_session';

  const demoUsers = [
    { email: 'user@example.com', pass: '123456', name: 'Demo User' },
    { email: 'admin@example.com', pass: 'admin123', name: 'Admin' }
  ];

  function saveSession(user, remember) {
    const ttl = remember ? 1000 * 60 * 60 * 24 * 30 : 1000 * 60 * 60 * 2;
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      email: user.email,
      name: user.name,
      expiresAt: Date.now() + ttl
    }));
  }

  function login(email, pass, remember) {
    const matched = demoUsers.find(u => u.email === email && u.pass === pass);

    if (!matched) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Invalid email or password.' });
      return;
    }

    saveSession(matched, remember);

    if (remember) localStorage.setItem('miniShop_remember_email', matched.email);
    else localStorage.removeItem('miniShop_remember_email');

    Swal.fire({
      icon: 'success',
      title: 'Welcome, ' + matched.name,
      showConfirmButton: false,
      timer: 900
    }).then(() => {
      window.location.href = 'home.html';
    });
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    Swal.fire({
      icon: 'success',
      title: 'Logged out',
      timer: 800,
      showConfirmButton: false
    }).then(() => {
      window.location.href = 'index.html';
    });
  }

  function isLoggedIn() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    try {
      const session = JSON.parse(raw);
      if (!session.expiresAt || Date.now() > session.expiresAt) {
        localStorage.removeItem(SESSION_KEY);
        return false;
      }
      return true;
    } catch (error) {
      localStorage.removeItem(SESSION_KEY);
      return false;
    }
  }

  function currentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      const session = JSON.parse(raw);
      if (!session.expiresAt || Date.now() > session.expiresAt) return null;
      return { email: session.email, name: session.name };
    } catch (error) {
      return null;
    }
  }

  function requireAuth() {
    if (!isLoggedIn()) window.location.href = 'index.html';
  }

  return { login: login, logout: logout, isLoggedIn: isLoggedIn, currentUser: currentUser, requireAuth: requireAuth };
})();
