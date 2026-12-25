/**
 * Theme Management Module
 * Handles light/dark theme switching, localStorage persistence, and OS preference detection.
 */

const ALLOWED_THEMES = ['dark', 'light'];

function getStoredTheme() {
  try {
    const stored = localStorage.getItem('theme');
    return ALLOWED_THEMES.includes(stored) ? stored : null;
  } catch (_) {
    return null; // Storage is blocked
  }
}

function storeTheme(theme) {
  try {
    localStorage.setItem('theme', theme);
  } catch (_) {}
}

export function getPreferredTheme() {
  const params = new URLSearchParams(window.location.search);
  const urlTheme = params.get('theme');
  if (urlTheme && ALLOWED_THEMES.includes(urlTheme)) {
    return urlTheme;
  }
  const stored = getStoredTheme();
  if (stored) {
    return stored;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme) {
  const safeTheme = ALLOWED_THEMES.includes(theme) ? theme : 'light';
  document.documentElement.setAttribute('data-theme', safeTheme);

  // Update icon visibility
  document.querySelectorAll('.icon-sun').forEach(el => {
    el.style.display = safeTheme === 'dark' ? 'block' : 'none';
  });
  document.querySelectorAll('.icon-moon').forEach(el => {
    el.style.display = safeTheme === 'dark' ? 'none' : 'block';
  });
}

export function initTheme() {
  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');

  // Initial theme setup
  applyTheme(getPreferredTheme());

  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      storeTheme(next);
    });
  });

  // Listen for OS theme changes if user hasn't explicitly set a preference
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!getStoredTheme()) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
}
