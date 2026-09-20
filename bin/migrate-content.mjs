import fs from 'fs';
import path from 'path';
import * as yaml from 'js-yaml';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Helper to ensure directory exists
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Helper to normalize base filename
function getBaseName(filename) {
  return filename
    .replace(/\.en\.md$/, '')
    .replace(/\.de\.md$/, '')
    .replace(/\.md$/, '');
}

// Process a single markdown file
function processPost(srcPath, lang) {
  const content = fs.readFileSync(srcPath, 'utf8');
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    console.warn('Could not parse frontmatter in:', srcPath);
    return null;
  }

  let fm = {};
  try {
    fm = yaml.load(match[1]) || {};
  } catch (e) {
    console.error('YAML error in:', srcPath, e);
    return null;
  }

  const body = match[2];
  const filename = path.basename(srcPath);
  const baseName = getBaseName(filename);

  // Build clean frontmatter for Hugo
  const newFm = {
    title: fm.title || baseName,
    date: fm.date || new Date().toISOString(),
    author: fm.author || 'Tim Bernhard',
    slug: fm.slug || baseName.replace(/^\d{4}-\d{2}-\d{2}-/, ''),
    draft: Boolean(fm.draft),
  };

  if (fm.categories && Array.isArray(fm.categories) && fm.categories.length > 0) {
    newFm.categories = fm.categories;
  }

  if (fm.featured) {
    newFm.featured = true;
  }

  if (fm.description && typeof fm.description === 'string') {
    newFm.description = fm.description;
  }

  if (fm.cover_image && typeof fm.cover_image === 'string') {
    newFm.cover_image = fm.cover_image;
  }

  if (fm.updated) {
    newFm.lastmod = fm.updated;
  }

  // Determine translationKey
  if (fm.translations && fm.translations.en) {
    newFm.translationKey = fm.translations.en;
  } else {
    newFm.translationKey = baseName;
  }

  // Aliases for historical WordPress links
  const aliases = [];
  if (fm.link && typeof fm.link === 'string') {
    try {
      const parsedUrl = new URL(fm.link);
      const pathname = parsedUrl.pathname;
      if (pathname && pathname !== '/') {
        aliases.push(pathname);
        if (pathname.endsWith('/')) {
          aliases.push(pathname.slice(0, -1));
        } else {
          aliases.push(pathname + '/');
        }
      }
    } catch {
      // not a full URL, ignore
    }
  }

  if (aliases.length > 0) {
    newFm.aliases = Array.from(new Set(aliases));
  }

  const newYaml = yaml.dump(newFm, { lineWidth: -1 });
  const newContent = `---\n${newYaml}---\n\n${body.trim()}\n`;

  return {
    filename,
    baseName,
    content: newContent,
  };
}

// Migrate all posts for a language
function migratePosts(sourceSubdir, lang) {
  const srcBase = path.join(rootDir, sourceSubdir);
  const targetBase = path.join(rootDir, 'content', lang, 'blog');

  if (!fs.existsSync(srcBase)) {
    console.warn(`Source folder ${srcBase} does not exist.`);
    return;
  }

  let count = 0;
  const years = fs.readdirSync(srcBase);
  for (const year of years) {
    const yearDir = path.join(srcBase, year);
    if (!fs.statSync(yearDir).isDirectory()) continue;

    const targetYearDir = path.join(targetBase, year);
    ensureDir(targetYearDir);

    const files = fs.readdirSync(yearDir);
    for (const file of files) {
      if (!file.endsWith('.md')) continue;
      const srcFile = path.join(yearDir, file);
      const post = processPost(srcFile, lang);
      if (post) {
        const destFile = path.join(targetYearDir, `${post.baseName}.md`);
        fs.writeFileSync(destFile, post.content, 'utf8');
        count++;
      }
    }
  }
  console.log(`Migrated ${count} posts for ${lang} to ${targetBase}`);
}

// Migrate pages
function migratePages() {
  const pages = [
    {
      src: 'source/_pages_en/about.en.md',
      dest: 'content/en/pages/about.md',
      slug: 'about',
      title: 'About me',
      translationKey: 'about',
      aliases: ['/ueber-mich/', '/about/'],
    },
    {
      src: 'source/_pages_de/about.de.md',
      dest: 'content/de/pages/about.md',
      slug: 'about',
      title: 'Über mich',
      translationKey: 'about',
      aliases: ['/ueber-mich/', '/about/'],
    },
    {
      src: 'source/_pages_en/impressum.en.md',
      dest: 'content/en/pages/imprint.md',
      slug: 'imprint',
      title: 'Imprint',
      translationKey: 'imprint',
      aliases: ['/impressum/', '/impressum', '/imprint/', '/imprint'],
    },
    {
      src: 'source/_pages_de/impressum.de.md',
      dest: 'content/de/pages/imprint.md',
      slug: 'imprint',
      title: 'Impressum',
      translationKey: 'imprint',
      aliases: ['/impressum/', '/impressum', '/imprint/', '/imprint'],
    },
  ];

  for (const page of pages) {
    const srcPath = path.join(rootDir, page.src);
    const destPath = path.join(rootDir, page.dest);
    if (!fs.existsSync(srcPath)) continue;

    ensureDir(path.dirname(destPath));
    const content = fs.readFileSync(srcPath, 'utf8');
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!match) continue;

    let fm = yaml.load(match[1]) || {};
    const body = match[2];

    const newFm = {
      title: page.title || fm.title,
      author: 'Tim Bernhard',
      slug: page.slug,
      translationKey: page.translationKey,
      aliases: page.aliases,
      layout: 'page',
    };

    const newContent = `---\n${yaml.dump(newFm, { lineWidth: -1 })}---\n\n${body.trim()}\n`;
    fs.writeFileSync(destPath, newContent, 'utf8');
    console.log(`Migrated page to ${destPath}`);
  }
}

// Create section indices
function createSectionIndices() {
  // Blog index for EN
  ensureDir(path.join(rootDir, 'content/en/blog'));
  fs.writeFileSync(
    path.join(rootDir, 'content/en/blog/_index.md'),
    `---
title: "Blog"
aliases:
  - /blog/en/index.en/
  - /blog/en/index.en
---
`,
    'utf8'
  );

  // Blog index for DE
  ensureDir(path.join(rootDir, 'content/de/blog'));
  fs.writeFileSync(
    path.join(rootDir, 'content/de/blog/_index.md'),
    `---
title: "Blog"
aliases:
  - /blog/de/index.de/
  - /blog/de/index.de
---
`,
    'utf8'
  );

  // Root home for EN
  ensureDir(path.join(rootDir, 'content/en'));
  fs.writeFileSync(
    path.join(rootDir, 'content/en/_index.md'),
    `---
title: "genieblog.ch"
tagline: "Developer & Chemist"
aliases:
  - /index.en/
  - /index.en
---
`,
    'utf8'
  );

  // Root home for DE
  ensureDir(path.join(rootDir, 'content/de'));
  fs.writeFileSync(
    path.join(rootDir, 'content/de/_index.md'),
    `---
title: "genieblog.ch"
tagline: "Entwickler & Chemiker"
aliases:
  - /index.de/
  - /index.de
---
`,
    'utf8'
  );
}

// Execute migration
console.log('--- Starting Migration ---');
migratePosts('source/_posts_en', 'en');
migratePosts('source/_posts_de', 'de');
migratePages();
createSectionIndices();
console.log('--- Migration Completed Successfully ---');
