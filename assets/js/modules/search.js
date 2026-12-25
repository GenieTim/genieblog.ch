/**
 * Live Search Module
 * Implements client-side in-memory search, keyboard shortcuts, accessible navigation,
 * and secure DOM-based highlighted result rendering (free of XSS & attribute corruption).
 */

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Safely decodes HTML entities into normal unicode characters using DOMParser
 */
function decodeHtmlEntities(str) {
  if (!str) return '';
  const doc = new DOMParser().parseFromString(str, 'text/html');
  return doc.body.textContent || '';
}

/**
 * Builds a DocumentFragment containing plain text with matching words wrapped in <mark> elements.
 * Uses safe DOM nodes instead of regex string replacement on HTML markup to prevent attribute corruption.
 */
function createHighlightedFragment(rawText, words) {
  const fragment = document.createDocumentFragment();
  const cleanText = decodeHtmlEntities(rawText);

  const validWords = (words || []).filter(w => w && w.trim().length > 0);
  if (validWords.length === 0) {
    fragment.appendChild(document.createTextNode(cleanText));
    return fragment;
  }

  const pattern = new RegExp(`(${validWords.map(escapeRegex).join('|')})`, 'gi');
  const parts = cleanText.split(pattern);

  parts.forEach(part => {
    if (!part) return;
    const isMatch = validWords.some(w => w.toLowerCase() === part.toLowerCase());
    if (isMatch) {
      const mark = document.createElement('mark');
      mark.style.cssText = 'background:var(--accent-amber-glow);color:var(--accent-amber);padding:0 2px;border-radius:2px;';
      mark.textContent = part;
      fragment.appendChild(mark);
    } else {
      fragment.appendChild(document.createTextNode(part));
    }
  });

  return fragment;
}

export function initSearch() {
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-modal-input');
  const searchResults = document.getElementById('search-results');
  const searchTriggers = document.querySelectorAll('.search-trigger-btn');
  const searchCloseBtn = document.getElementById('search-close-btn');

  if (!searchModal || !searchInput || !searchResults) return;

  let searchIndex = null;
  let fetchPromise = null;
  let selectedIndex = -1;

  function loadSearchIndex() {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (fetchPromise) return fetchPromise;

    const dataUrl = searchModal.getAttribute('data-search-url');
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
        console.error('Failed to load search index:', err);
        fetchPromise = null;
        return [];
      });

    return fetchPromise;
  }

  function openSearch() {
    searchModal.classList.add('active');
    searchModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    loadSearchIndex();
    setTimeout(() => searchInput.focus(), 50);
  }

  function closeSearch() {
    searchModal.classList.remove('active');
    searchModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    searchInput.value = '';
    searchResults.innerHTML = '';
    selectedIndex = -1;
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

  // Event Listeners for Open/Close
  searchTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openSearch();
    });
  });

  if (searchCloseBtn) {
    searchCloseBtn.addEventListener('click', closeSearch);
  }

  searchModal.addEventListener('click', (e) => {
    if (e.target === searchModal) closeSearch();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA')) {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape' && searchModal.classList.contains('active')) {
      e.preventDefault();
      closeSearch();
    }
  });

  // Search input processing
  searchInput.addEventListener('input', async (e) => {
    const query = e.target.value.trim().toLowerCase();
    if (!query) {
      searchResults.innerHTML = '';
      selectedIndex = -1;
      return;
    }

    const index = await loadSearchIndex();
    // The query may have changed (or the modal closed) while the index was loading
    if (searchInput.value.trim().toLowerCase() !== query) return;
    const words = query.split(/\s+/).filter(Boolean);

    const matches = index.filter(item => {
      const title = (item.title || '').toLowerCase();
      const summary = (item.summary || '').toLowerCase();
      const content = (item.content || '').toLowerCase();
      const target = `${title} ${summary} ${content}`;
      return words.every(word => target.includes(word));
    }).slice(0, 15);

    searchResults.innerHTML = '';
    selectedIndex = -1;

    if (matches.length === 0) {
      const isDe = document.documentElement.lang === 'de';
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'search-no-results';
      emptyDiv.style.cssText = 'padding:2rem;text-align:center;color:var(--text-muted);';
      emptyDiv.textContent = isDe
        ? `Keine Artikel gefunden für "${query}"`
        : `No articles found matching "${query}"`;
      searchResults.appendChild(emptyDiv);
      return;
    }

    // Build DOM safely without innerHTML string interpolation
    matches.forEach((item, idx) => {
      const link = document.createElement('a');
      link.href = item.permalink;
      link.className = 'search-result-item';
      link.setAttribute('data-index', idx);

      const titleEl = document.createElement('div');
      titleEl.className = 'search-result-title';
      titleEl.appendChild(createHighlightedFragment(item.title, words));

      const snippetEl = document.createElement('div');
      snippetEl.className = 'search-result-snippet';
      snippetEl.appendChild(createHighlightedFragment(item.summary || '', words));

      link.appendChild(titleEl);
      link.appendChild(snippetEl);
      searchResults.appendChild(link);
    });
  });

  // Keyboard navigation within results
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
