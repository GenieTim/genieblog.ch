/**
 * genieblog.ch - Main Entry Point
 * Modularized ES architecture compiled via Hugo's native js.Build (esbuild).
 */

import { initTheme } from './modules/theme.js';
import { initNavigation } from './modules/navigation.js';
import { initReadingProgress } from './modules/reading-progress.js';
import { initSearch } from './modules/search.js';
import { initMathJax } from './modules/mathjax.js';
import { initCodeCopy } from './modules/code-copy.js';
import { initFlowCanvas } from './modules/flow/engine.js';

function init() {
  initTheme();
  initNavigation();
  initReadingProgress();
  initSearch();
  initMathJax();
  initCodeCopy();
  initFlowCanvas();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
