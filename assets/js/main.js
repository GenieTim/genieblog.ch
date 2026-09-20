/**
 * genieblog.ch - Main JavaScript
 * Includes Theme Switcher, Live Search, Reading Progress, MathJax Loader, Mobile Nav, and Code Copy
 */

(function () {
  'use strict';

  // --- 1. Theme Management ---
  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');

  function getPreferredTheme() {
    const params = new URLSearchParams(window.location.search);
    const urlTheme = params.get('theme');
    if (urlTheme) return urlTheme;
    const stored = localStorage.getItem('theme');
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    // Update icon visibility if present
    document.querySelectorAll('.icon-sun').forEach(el => {
      el.style.display = theme === 'dark' ? 'block' : 'none';
    });
    document.querySelectorAll('.icon-moon').forEach(el => {
      el.style.display = theme === 'dark' ? 'none' : 'block';
    });
  }

  // Initial theme setup
  applyTheme(getPreferredTheme());

  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  });

  // Listen for OS theme changes if user hasn't set a preference
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!localStorage.getItem('theme')) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });

  // --- 2. Mobile Navigation Toggle ---
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const mainNav = document.getElementById('main-nav');
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      mainNav.classList.toggle('open');
      const expanded = mainNav.classList.contains('open');
      mobileToggle.setAttribute('aria-expanded', expanded);
    });
  }

  // --- 3. Reading Progress Bar ---
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
      progressBar.style.width = scrolled + '%';
    }, { passive: true });
  }

  // --- 4. Live Search Modal ---
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-modal-input');
  const searchResults = document.getElementById('search-results');
  const searchTriggers = document.querySelectorAll('.search-trigger-btn');
  const searchCloseBtn = document.getElementById('search-close-btn');

  let searchIndex = null;
  let fetchPromise = null;
  let selectedIndex = -1;

  function loadSearchIndex() {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (fetchPromise) return fetchPromise;

    const dataUrl = searchModal ? searchModal.getAttribute('data-search-url') : null;
    const lang = document.documentElement.lang || 'en';
    const url = dataUrl || (lang === 'de' ? '/de/search.json' : '/search.json');

    fetchPromise = fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        searchIndex = data;
        return data;
      })
      .catch(err => {
        console.warn('Could not load search index', err);
        fetchPromise = null;
        return null;
      });

    return fetchPromise;
  }

  async function openSearch() {
    if (!searchModal) return;
    searchModal.classList.add('active');
    searchModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      if (searchInput) searchInput.focus();
    }, 50);
    await loadSearchIndex();
  }

  function closeSearch() {
    if (!searchModal) return;
    searchModal.classList.remove('active');
    searchModal.setAttribute('aria-hidden', 'true');
    if (searchInput) searchInput.value = '';
    if (searchResults) searchResults.innerHTML = '';
    selectedIndex = -1;
  }

  searchTriggers.forEach(btn => {
    btn.addEventListener('click', openSearch);
    btn.addEventListener('mouseenter', loadSearchIndex, { once: true });
    btn.addEventListener('focus', loadSearchIndex, { once: true });
  });
  if (searchCloseBtn) searchCloseBtn.addEventListener('click', closeSearch);

  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
  }

  // Keyboard shortcut: '/' or 'Cmd+K' to open search, 'Escape' to close
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchModal && searchModal.classList.contains('active')) {
      closeSearch();
    }
    if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) &&
        !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      openSearch();
    }
  });

  // Search filter and render
  if (searchInput && searchResults) {
    searchInput.addEventListener('input', async (e) => {
      const query = e.target.value.trim().toLowerCase();
      if (!query) {
        searchResults.innerHTML = '';
        return;
      }

      if (!searchIndex) {
        searchResults.innerHTML = `
          <div style="padding: 1.5rem; text-align: center; color: var(--text-muted);">
            Loading search index...
          </div>`;
        await loadSearchIndex();
        if (!searchIndex || searchIndex.length === 0) {
          searchResults.innerHTML = `
            <div style="padding: 1.5rem; text-align: center; color: var(--text-muted);">
              Could not load search index.
            </div>`;
          return;
        }
      }

      const words = query.split(/\s+/).filter(Boolean);
      const matches = searchIndex.filter(item => {
        const title = (item.title || '').toLowerCase();
        const summary = (item.summary || '').toLowerCase();
        const cats = (item.categories || []).join(' ').toLowerCase();
        const content = (item.content || '').toLowerCase();
        const target = `${title} ${cats} ${summary} ${content}`;
        return words.every(word => target.includes(word));
      }).slice(0, 10);

      if (matches.length === 0) {
        searchResults.innerHTML = `
          <div style="padding: 1.5rem; text-align: center; color: var(--text-muted);">
            No articles found matching "<strong>${escapeHtml(query)}</strong>"
          </div>`;
        return;
      }

      selectedIndex = -1;
      searchResults.innerHTML = matches.map((item, idx) => `
        <a href="${item.permalink}" class="search-result-item" data-index="${idx}">
          <div class="search-result-title">${highlight(item.title, words)}</div>
          <div class="search-result-snippet">${highlight(item.summary || '', words)}</div>
        </a>
      `).join('');
    });

    searchInput.addEventListener('keydown', (e) => {
      const items = searchResults.querySelectorAll('.search-result-item');
      if (items.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % items.length;
        updateSearchSelection(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + items.length) % items.length;
        updateSearchSelection(items);
      } else if (e.key === 'Enter') {
        if (selectedIndex >= 0 && items[selectedIndex]) {
          e.preventDefault();
          items[selectedIndex].click();
        }
      }
    });
  }

  function updateSearchSelection(items) {
    items.forEach((item, idx) => {
      if (idx === selectedIndex) {
        item.classList.add('selected');
        item.scrollIntoView({ block: 'nearest' });
      } else {
        item.classList.remove('selected');
      }
    });
  }

  function decodeEntities(str) {
    const txt = document.createElement('textarea');
    txt.innerHTML = str;
    return txt.value;
  }

  function highlight(text, words) {
    let clean = decodeEntities(text || '');
    let html = escapeHtml(clean);
    words.forEach(word => {
      if (!word) return;
      const regex = new RegExp(`(${escapeRegex(word)})`, 'gi');
      html = html.replace(regex, '<mark style="background:var(--accent-amber-glow);color:var(--accent-amber);padding:0 2px;border-radius:2px;">$1</mark>');
    });
    return html;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // --- 5. MathJax on-demand Loader ---
  const contentEl = document.querySelector('.prose');
  if (contentEl) {
    const raw = contentEl.innerHTML;
    if (raw.includes('<math>') || raw.includes('<inline-math>') || raw.includes('\\(') || raw.includes('\\[') || raw.includes('$$')) {
      contentEl.innerHTML = raw
        .replace(/<inline-math>/g, '\\(')
        .replace(/<\/inline-math>/g, '\\)')
        .replace(/<math>/g, '\\[')
        .replace(/<\/math>/g, '\\]');

      window.MathJax = {
        tex: {
          inlineMath: [['\\(', '\\)'], ['$', '$']],
          displayMath: [['\\[', '\\]'], ['$$', '$$']]
        },
        svg: { fontCache: 'global' }
      };

      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js';
      script.async = true;
      script.id = 'MathJax-script';
      document.head.appendChild(script);
    }
  }

  // --- 6. Code Block Copy Button & Language Badge ---
  document.querySelectorAll('.prose pre').forEach((pre) => {
    // Avoid double wrapping
    if (pre.parentElement && pre.parentElement.classList.contains('code-block-wrapper')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const header = document.createElement('div');
    header.className = 'code-block-header';

    const code = pre.querySelector('code');
    let lang = 'code';
    if (code && code.className) {
      const match = code.className.match(/language-([a-zA-Z0-9_-]+)/);
      if (match) lang = match[1];
    }

    const badge = document.createElement('span');
    badge.className = 'code-lang-badge';
    badge.textContent = lang.toUpperCase();
    header.appendChild(badge);

    const copyBtn = document.createElement('button');
    copyBtn.className = 'code-copy-btn';
    copyBtn.type = 'button';
    copyBtn.setAttribute('aria-label', 'Copy code to clipboard');
    copyBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
      </svg>
      <span>Copy</span>
    `;

    copyBtn.addEventListener('click', async () => {
      const text = (code || pre).innerText;
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span style="color: #10b981;">Copied!</span>
        `;
        setTimeout(() => {
          copyBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <span>Copy</span>
          `;
        }, 2000);
      } catch (err) {
        console.warn('Copy failed', err);
      }
    });

    header.appendChild(copyBtn);
    wrapper.insertBefore(header, pre);
  });

  // --- 7. Kinetic Lattice Canvas Simulation (Inspiration: Z3slYfqL) ---
  const canvas = document.getElementById('lattice-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let animationFrameId = null;
    let particles = [];
    let mouse = { x: -1000, y: -1000, radius: 130, active: false };
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      if (width === 0 || height === 0) return;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.resetTransform();
      ctx.scale(dpr, dpr);
      initParticles();
    }

    function initParticles() {
      particles = [];
      const cols = Math.max(5, Math.floor(width / 68));
      const rows = Math.max(3, Math.floor(height / 54));
      const xSpacing = width / (cols + 1);
      const ySpacing = height / (rows + 1);

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const offsetX = (j % 2 === 1) ? xSpacing * 0.5 : 0;
          const originX = xSpacing * (i + 1) + offsetX;
          const originY = ySpacing * (j + 1);

          if (originX > width - 8 || originX < 8) continue;

          const cType = (i + j) % 3 === 0 ? 'amber' : ((i + j) % 3 === 1 ? 'teal' : 'lime');
          particles.push({
            originX,
            originY,
            x: originX,
            y: originY,
            vx: 0,
            vy: 0,
            radius: (i + j) % 3 === 0 ? 3.5 : 2.5,
            colorType: cType,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
    }

    let time = 0;
    function render() {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const amberColor = isDark ? '#f59e0b' : '#d97706';
      const tealColor = isDark ? '#00f0ff' : '#0284c7';
      const limeColor = '#32cd32';
      const bondColor = isDark ? 'rgba(0, 240, 255, 0.16)' : 'rgba(2, 132, 199, 0.30)';
      const amberBond = isDark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(217, 119, 6, 0.30)';
      const limeBond = isDark ? 'rgba(50, 205, 50, 0.18)' : 'rgba(40, 167, 69, 0.30)';

      // 1. Update positions
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          const harmonicX = Math.sin(time * 1.2 + p.phase) * 3;
          const harmonicY = Math.cos(time * 0.9 + p.phase * 1.3) * 3;
          const targetX = p.originX + harmonicX;
          const targetY = p.originY + harmonicY;

          let dx = p.x - mouse.x;
          let dy = p.y - mouse.y;
          let dist = Math.sqrt(dx * dx + dy * dy);
          if (mouse.active && dist < mouse.radius && dist > 0) {
            const force = (1 - dist / mouse.radius) * 35;
            p.vx += (dx / dist) * force * 0.1;
            p.vy += (dy / dist) * force * 0.1;
          }

          p.vx += (targetX - p.x) * 0.06;
          p.vy += (targetY - p.y) * 0.06;
          p.vx *= 0.85;
          p.vy *= 0.85;

          p.x += p.vx;
          p.y += p.vy;
        } else {
          p.x = p.originX;
          p.y = p.originY;
        }
      }

      // 2. Draw bonds & energy packets
      const maxDist = width < 500 ? 75 : 90;
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const alpha = 1 - dist / maxDist;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = p1.colorType === 'amber' ? amberBond : (p1.colorType === 'lime' ? limeBond : bondColor);
            ctx.lineWidth = alpha * (isDark ? 1.4 : 1.9);
            ctx.stroke();

            // Energy packet travelling along bond
            if (!prefersReducedMotion && (i + j) % 5 === 0) {
              const t = (time * 0.6 + (i * 0.15)) % 1;
              const px = p1.x + dx * t;
              const py = p1.y + dy * t;
              ctx.beginPath();
              ctx.arc(px, py, 1.8, 0, Math.PI * 2);
              ctx.fillStyle = (i % 2 === 0) ? '#32cd32' : (isDark ? '#00f0ff' : '#0284c7');
              ctx.fill();
            }
          }
        }
      }

      // 3. Draw nodes
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        let nodeColor = p.colorType === 'amber' ? amberColor : (p.colorType === 'lime' ? limeColor : tealColor);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        if (isDark && p.radius > 3) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius + 2.5, 0, Math.PI * 2);
          let glowColor = p.colorType === 'amber' ? 'rgba(245, 158, 11, 0.15)' : (p.colorType === 'lime' ? 'rgba(50, 205, 50, 0.18)' : 'rgba(0, 240, 255, 0.15)');
          ctx.fillStyle = glowColor;
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    }

    window.addEventListener('resize', resize);
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    canvas.addEventListener('mouseleave', () => {
      mouse.active = false;
    });
    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - rect.left;
        mouse.y = e.touches[0].clientY - rect.top;
        mouse.active = true;
      }
    }, { passive: true });
    canvas.addEventListener('touchend', () => {
      mouse.active = false;
    });

    // Re-render when theme changes
    const observer = new MutationObserver(() => {
      if (prefersReducedMotion) render();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    resize();
    render();
  }

})();
