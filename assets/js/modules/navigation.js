/**
 * Navigation Module
 * Handles mobile hamburger toggle and mobile category pill scroll alignment.
 */

export function initNavigation() {
  // Mobile Navigation Toggle
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const mainNav = document.getElementById('main-nav');
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      mainNav.classList.toggle('open');
      const expanded = mainNav.classList.contains('open');
      mobileToggle.setAttribute('aria-expanded', expanded);
    });
  }

  // Active Category Pill Auto-Scroll on Mobile
  const activePill = document.querySelector('.blog-category-filter-bar .category-pill.active');
  if (activePill && window.innerWidth < 860) {
    try {
      activePill.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
    } catch (_) {}
  }
}
