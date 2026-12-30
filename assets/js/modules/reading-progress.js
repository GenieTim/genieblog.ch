/**
 * Reading Progress Bar Module
 * Tracks article scroll depth and updates the top reading progress indicator.
 */

export function initReadingProgress() {
  const progressBar = document.getElementById('reading-progress');
  const isArticlePage = document.querySelector('article.single-article-flow, article.h-entry');

  if (progressBar && isArticlePage) {
    window.addEventListener('scroll', () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = height > 0 ? Math.min(1, Math.max(0, winScroll / height)) : 0;
      progressBar.style.transform = `scaleX(${scrolled})`;
    }, { passive: true });
  } else if (progressBar) {
    progressBar.style.display = 'none';
  }
}
