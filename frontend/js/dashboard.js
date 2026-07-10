/**
 * StudySphere AI — Dashboard Utilities
 */

document.addEventListener('DOMContentLoaded', () => {
  setupDashboardInteractions();
  loadDashboardStats();
});

/**
 * Quick Action Cards — navigate to linked pages
 */
function setupDashboardInteractions() {
  document.querySelectorAll('.quick-action-card').forEach(card => {
    card.addEventListener('click', () => {
      const page = card.getAttribute('data-href');
      if (page) window.location.href = page;
    });
  });
}

/**
 * Load user stats from session storage and populate widgets
 */
function loadDashboardStats() {
  const session = localStorage.getItem('userSession');
  const user = session ? JSON.parse(session) : { streak: 0, xp: 0 };

  const streakEl = document.getElementById('userStreakStat');
  if (streakEl) streakEl.textContent = `${user.streak || 0} Days`;
}
