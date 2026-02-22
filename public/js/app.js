// ─── Mobile Menu ─────────────────────────────────────────────────────────────
const menuToggle = document.getElementById('menu-toggle');
const navLinks   = document.getElementById('nav-links');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => navLinks.classList.toggle('visible'));
  navLinks.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('click', () => navLinks.classList.remove('visible'));
  });
}

// ─── Dropdown Panels ──────────────────────────────────────────────────────────
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const panel = document.getElementById(btn.dataset.target);
    if (!panel) return;
    document.querySelectorAll('.dropdown-panel.visible').forEach(p => {
      if (p !== panel) p.classList.remove('visible');
    });
    panel.classList.toggle('visible');
  });
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-btn') && !e.target.closest('.dropdown-panel')) {
    document.querySelectorAll('.dropdown-panel.visible').forEach(p => p.classList.remove('visible'));
  }
});

// ─── Toast ────────────────────────────────────────────────────────────────────
window.showToast = function(msg, type = 'info') {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
};
