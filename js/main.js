document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('#siteYearFooter').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  const current = location.pathname.split('/').pop() || 'home.html';
  document.querySelectorAll('.navbar .nav-link').forEach(function (link) {
    const href = (link.getAttribute('href') || '').split('#')[0];
    if (href && href.endsWith(current)) link.classList.add('active');
  });

  document.querySelectorAll('#logoutLink').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      Swal.fire({
        title: 'Log out?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Log out',
        cancelButtonText: 'Cancel'
      }).then(function (result) {
        if (result.isConfirmed) Auth.logout();
      });
    });
  });

  const root = document.documentElement;
  const savedTheme = localStorage.getItem('miniShop_theme');
  if (savedTheme) root.setAttribute('data-bs-theme', savedTheme);

  function syncThemeIcon() {
    const dark = root.getAttribute('data-bs-theme') === 'dark';
    document.querySelectorAll('#themeToggle i').forEach(function (icon) {
      icon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
    });
  }

  document.querySelectorAll('#themeToggle').forEach(function (button) {
    button.addEventListener('click', function () {
      const next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-bs-theme', next);
      localStorage.setItem('miniShop_theme', next);
      syncThemeIcon();
    });
  });

  syncThemeIcon();

  const newsletter = document.getElementById('footerNewsletter');
  if (newsletter) {
    newsletter.addEventListener('submit', function (event) {
      event.preventDefault();
      const email = document.getElementById('newsletterEmail').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        Swal.fire('Invalid email', 'Please enter a valid email address.', 'error');
        return;
      }
      Swal.fire({
        icon: 'success',
        title: 'Subscribed',
        text: 'Thanks for subscribing.',
        timer: 1400,
        showConfirmButton: false
      });
      newsletter.reset();
    });
  }

  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (window.Cart) Cart.updateCountBadge('#cartCountBadge');
});
