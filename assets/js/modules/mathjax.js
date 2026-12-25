/**
 * On-demand MathJax Loader Module
 * Loads MathJax with Subresource Integrity (SRI) only when mathematical notation is detected on the page.
 */

export function initMathJax() {
  const contentEl = document.querySelector('.prose');
  if (!contentEl) return;

  const text = contentEl.textContent || '';
  const html = contentEl.innerHTML || '';

  const hasMath = html.includes('<math>') ||
                  html.includes('<inline-math>') ||
                  text.includes('\\(') ||
                  text.includes('\\[') ||
                  text.includes('$$');

  if (hasMath) {
    // MathJax only looks for delimiters, so turn the custom elements into delimited text
    contentEl.querySelectorAll('inline-math').forEach(el => el.replaceWith(`\\(${el.textContent}\\)`));
    contentEl.querySelectorAll('math').forEach(el => el.replaceWith(`\\[${el.textContent}\\]`));

    window.MathJax = {
      tex: {
        inlineMath: [['\\(', '\\)'], ['$', '$']],
        displayMath: [['\\[', '\\]'], ['$$', '$$']]
      },
      svg: { fontCache: 'global' }
    };

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js';
    script.crossOrigin = 'anonymous';
    script.integrity = 'sha384-AHAnt9ZhGeHIrydA1Kp1L7FN+2UosbF7RQg6C+9Is/a7kDpQ1684C2iH2VWil6r4';
    script.async = true;
    script.id = 'MathJax-script';
    script.onerror = () => console.warn('MathJax could not be loaded');
    document.head.appendChild(script);
  }
}
