/**
 * StudySphere AI — Core Global Script
 * NOTE: Theme, logout, and notification init are exposed as window functions
 * and called by components.js AFTER the header is injected into the DOM.
 */

const API_BASE = 'http://127.0.0.1:8000/api/v1';

// ─── Auth Guard ─────────────────────────────────────────────────────────────
/**
 * Call on every protected page. Redirects to login if no token found.
 */
window.requireAuth = function () {
  const token = localStorage.getItem('accessToken');
  if (!token) {
    window.location.replace('login.html');
    return false;
  }
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userSession');
      window.location.replace('login.html');
      return false;
    }
  } catch (e) {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userSession');
    window.location.replace('login.html');
    return false;
  }
  
  return true;
};

// Protect against BFCache (browser back button)
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    window.requireAuth();
  }
});

/**
 * Returns the current JWT token, or null.
 */
window.getToken = function () {
  return localStorage.getItem('accessToken');
};

/**
 * Returns standard fetch headers including Authorization.
 */
window.authHeaders = function (extra = {}) {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${window.getToken()}`,
    ...extra,
  };
};

// ─── Theme Management ────────────────────────────────────────────────────────
/**
 * Apply saved theme instantly (call in <head> inline script to avoid flash).
 */
window.applyStoredTheme = function () {
  const theme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-bs-theme', theme);
};

/**
 * Full theme init — binds toggle button. Called after header is in DOM.
 */
window.initTheme = function () {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  window.setTheme(savedTheme);

  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    // Remove stale listeners by cloning
    const fresh = btn.cloneNode(true);
    btn.parentNode.replaceChild(fresh, btn);
    fresh.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-bs-theme');
      window.setTheme(current === 'dark' ? 'light' : 'dark');
    });
  });
};

window.setTheme = function (theme) {
  document.documentElement.setAttribute('data-bs-theme', theme);
  localStorage.setItem('theme', theme);

  document.querySelectorAll('.theme-toggle-btn i').forEach(icon => {
    icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });

  window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
};

// ─── Global Settings (Accent Color, Font Size) ───────────────────────────────
window.initGlobalSettings = function () {
  const accentColors = {
    indigo:  { primary: '#4F46E5', rgb: '79, 70, 229' },
    cyan:    { primary: '#06B6D4', rgb: '6, 182, 212' },
    emerald: { primary: '#10B981', rgb: '16, 185, 129' },
    amber:   { primary: '#F59E0B', rgb: '245, 158, 11' },
    red:     { primary: '#EF4444', rgb: '239, 68, 68' },
    pink:    { primary: '#EC4899', rgb: '236, 72, 153' },
  };

  const savedColor = localStorage.getItem('studySphereAccent') || 'indigo';
  const savedSize  = localStorage.getItem('studySphereFontSize') || '15';

  if (accentColors[savedColor]) {
    document.documentElement.style.setProperty('--color-primary', accentColors[savedColor].primary);
    document.documentElement.style.setProperty('--color-primary-rgb', accentColors[savedColor].rgb);
  }
  document.documentElement.style.fontSize = `${savedSize}px`;

  window.addEventListener('settingsChanged', window.initGlobalSettings);
};

// ─── User Profile UI ─────────────────────────────────────────────────────────
window.updateUserProfileUI = function () {
  const session = localStorage.getItem('userSession');
  if (!session) return;
  try {
    const user = JSON.parse(session);
    document.querySelectorAll('.user-sidebar-name').forEach(el => {
      el.textContent = user.name || 'Student';
    });
    const welcome = document.getElementById('headerWelcomeText');
    if (welcome) welcome.textContent = `Welcome back, ${(user.name || 'Student').split(' ')[0]}!`;
  } catch (e) { /* ignore */ }
};

// ─── Mobile Sidebar ───────────────────────────────────────────────────────────
window.initSidebar = function () {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  let overlay = document.querySelector('.sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }

  const toggle = document.querySelector('.sidebar-toggle-btn');
  if (toggle) {
    const fresh = toggle.cloneNode(true);
    toggle.parentNode.replaceChild(fresh, toggle);
    fresh.addEventListener('click', () => {
      sidebar.classList.toggle('show');
      overlay.classList.toggle('show');
    });
  }

  overlay.addEventListener('click', () => {
    sidebar.classList.remove('show');
    overlay.classList.remove('show');
  });

  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', () => {
      sidebar.classList.remove('show');
      overlay.classList.remove('show');
    });
  });
};

// ─── Active Sidebar Link ──────────────────────────────────────────────────────
window.highlightActiveMenu = function () {
  const pageName = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.sidebar-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === pageName || (pageName === '' && href === 'dashboard.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
};

// ─── Glow Cards ───────────────────────────────────────────────────────────────
window.initGlowCards = function () {
  document.querySelectorAll('.glow-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--y', `${e.clientY - rect.top}px`);
    });
  });
};

// ─── Notifications ────────────────────────────────────────────────────────────
window.initNotifications = function () {
  const notifyBtn = document.getElementById('notificationBtn');
  if (!notifyBtn) return;

  // Remove stale listeners
  const fresh = notifyBtn.cloneNode(true);
  notifyBtn.parentNode.replaceChild(fresh, notifyBtn);

  fresh.addEventListener('click', e => {
    e.stopPropagation();
    let dropdown = document.getElementById('notificationDropdown');
    if (dropdown) { dropdown.remove(); return; }

    dropdown = document.createElement('div');
    dropdown.id = 'notificationDropdown';
    dropdown.className = 'notification-dropdown glass-panel rounded-4 shadow-lg p-3';

    dropdown.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h6 class="m-0 fw-bold"><i class="fa-solid fa-bell me-2 text-primary"></i>Notifications</h6>
        <span class="badge bg-danger rounded-pill" id="notifBadgeCount">3 New</span>
      </div>
      <div class="notification-list d-flex flex-column gap-2">
        <div class="notification-item p-2 rounded-3 border-start border-3 border-primary cursor-pointer" data-id="1">
          <p class="small fw-semibold m-0">AI Summary Complete</p>
          <span class="text-muted" style="font-size:0.75rem;">Your notes on "Machine Learning Intro" are ready.</span>
        </div>
        <div class="notification-item p-2 rounded-3 border-start border-3 border-success cursor-pointer" data-id="2">
          <p class="small fw-semibold m-0">🔥 Streak Milestone!</p>
          <span class="text-muted" style="font-size:0.75rem;">You've studied 5 days in a row. Keep it up!</span>
        </div>
        <div class="notification-item p-2 rounded-3 border-start border-3 border-warning cursor-pointer" data-id="3">
          <p class="small fw-semibold m-0">Upcoming Quiz Reminder</p>
          <span class="text-muted" style="font-size:0.75rem;">Scheduled quiz on "Computer Networks" in 2h.</span>
        </div>
      </div>
      <div class="text-center pt-2 mt-2 border-top border-secondary-subtle">
        <a href="#" id="markAllReadBtn" class="small text-decoration-none fw-bold" style="color:var(--color-primary);">
          Mark all as read
        </a>
      </div>
    `;

    document.body.appendChild(dropdown);

    // Position dropdown below button
    const rect = fresh.getBoundingClientRect();
    dropdown.style.position = 'fixed';
    dropdown.style.top = `${rect.bottom + 8}px`;
    dropdown.style.right = `${window.innerWidth - rect.right}px`;
    dropdown.style.width = '320px';
    dropdown.style.zIndex = '1050';

    // Mark individual as read
    dropdown.querySelectorAll('.notification-item').forEach(item => {
      item.addEventListener('click', () => {
        item.style.opacity = '0.5';
        item.style.borderLeftColor = 'var(--border-color)';
      });
    });

    // Mark all as read
    document.getElementById('markAllReadBtn')?.addEventListener('click', e => {
      e.preventDefault();
      dropdown.querySelectorAll('.notification-item').forEach(item => {
        item.style.opacity = '0.5';
        item.style.borderLeftColor = 'var(--border-color)';
      });
      const badge = document.querySelector('.notification-badge');
      if (badge) badge.style.display = 'none';
      document.getElementById('notifBadgeCount').textContent = '0 New';
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    const dropdown = document.getElementById('notificationDropdown');
    const btn = document.getElementById('notificationBtn');
    if (dropdown && !dropdown.contains(e.target) && e.target !== btn) {
      dropdown.remove();
    }
  });
};

// ─── Toast Notifications ──────────────────────────────────────────────────────
window.showToast = function (message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'position-fixed bottom-0 end-0 p-3';
    container.style.zIndex = '1100';
    document.body.appendChild(container);
  }

  const iconMap = {
    success: 'fa-circle-check',
    danger:  'fa-circle-xmark',
    error:   'fa-circle-xmark',
    warning: 'fa-triangle-exclamation',
    info:    'fa-circle-info',
  };
  const iconClass = iconMap[type] || 'fa-circle-check';
  const bgClass = type === 'error' ? 'danger' : type;

  const toast = document.createElement('div');
  toast.className = `toast align-items-center text-white border-0 bg-${bgClass} show`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body d-flex align-items-center gap-2">
        <i class="fa-solid ${iconClass}"></i>
        <span>${message}</span>
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Close"></button>
    </div>
  `;
  toast.querySelector('.btn-close').addEventListener('click', () => toast.remove());
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

// ─── Logout ───────────────────────────────────────────────────────────────────
window.initLogout = function () {
  const logoutBtn = document.getElementById('logoutBtn');
  if (!logoutBtn) return;

  const fresh = logoutBtn.cloneNode(true);
  logoutBtn.parentNode.replaceChild(fresh, logoutBtn);

  fresh.addEventListener('click', e => {
    e.preventDefault();
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userSession');
    // Replace history so Back button can't return to dashboard
    window.showToast('Signed out successfully.', 'info');
    setTimeout(() => {
      window.location.replace('login.html');
    }, 700);
  });
};

// ─── Bootstrap (called by DOMContentLoaded on non-dashboard pages, or by components.js) ──
document.addEventListener('DOMContentLoaded', () => {
  // Apply global settings (accent color, font size) — safe to run before header injection
  window.initGlobalSettings();

  // On non-dashboard pages (no components.js), init theme toggle directly
  // Dashboard pages do this via components.js AFTER injecting the header
  if (!document.querySelector('.dashboard-wrapper')) {
    window.initTheme();
  }
});
