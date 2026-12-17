/*
  jtgis blog — shared code for every page.

  Posts are the .md files in posts/. The list of files comes from the GitHub API
  (so there is no manifest to keep up to date); the files themselves are read
  from this site. Both are cached in the browser so moving between pages does
  not ask GitHub again, and a stale list is used if GitHub is unreachable.
*/

const Blog = (() => {
  const REPO = 'jtgis/blog';
  const LIST_URL = `https://api.github.com/repos/${REPO}/contents/posts`;
  const LIST_KEY = 'jtgis:posts';
  const LIST_TTL = 10 * 60 * 1000; // ask GitHub for the file list at most every 10 minutes

  // ---------- Small helpers ----------

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

  function parseDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    return m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(NaN);
  }

  function formatDate(s, style = 'long') {
    const d = parseDate(s);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-CA', { year: 'numeric', month: style, day: 'numeric' });
  }

  const storage = (kind) => { try { return window[kind]; } catch { return null; } };
  const local = storage('localStorage');
  const session = storage('sessionStorage');
  const get = (store, key) => { try { return JSON.parse(store.getItem(key)); } catch { return null; } };
  const put = (store, key, value) => { try { store.setItem(key, JSON.stringify(value)); } catch { /* full or blocked */ } };

  // ---------- Loading ----------

  async function listFiles() {
    const cached = local && get(local, LIST_KEY);
    if (cached && Date.now() - cached.at < LIST_TTL) return cached.files;
    try {
      const res = await fetch(LIST_URL, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
      const files = (await res.json())
        .filter((f) => f.type === 'file' && f.name.endsWith('.md'))
        .map((f) => ({ name: f.name, sha: f.sha }));
      if (local) put(local, LIST_KEY, { at: Date.now(), files });
      return files;
    } catch (err) {
      if (cached) return cached.files; // GitHub down or rate-limited: use the last list we saw
      throw err;
    }
  }

  async function readFile({ name, sha }) {
    const key = `jtgis:md:${sha}`;
    const hit = session && session.getItem(key);
    if (hit) return hit;
    const urls = [`posts/${name}`, `https://raw.githubusercontent.com/${REPO}/main/posts/${name}`];
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const text = await res.text();
        try { session && session.setItem(key, text); } catch { /* full */ }
        return text;
      } catch { /* try the next one */ }
    }
    return null;
  }

  let postsPromise;
  /** All posts, newest first. Drafts (draft: true) are left out unless asked for. */
  async function loadPosts({ drafts = false } = {}) {
    const all = await loadAll();
    return drafts ? all : all.filter((p) => !p.draft);
  }

  function loadAll() {
    postsPromise ??= (async () => {
      const files = await listFiles();
      const posts = await Promise.all(files.map(async (f) => {
        const text = await readFile(f);
        return text == null ? null : parsePost(text, f.name);
      }));
      return posts
        .filter(Boolean)
        .sort((a, b) => (parseDate(b.date) - parseDate(a.date)) || a.slug.localeCompare(b.slug));
    })();
    return postsPromise;
  }

  // ---------- Parsing ----------

  function parseFrontmatter(text) {
    const m = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/.exec(text);
    if (!m) return { data: {}, body: text };
    const data = {};
    for (const line of m[1].split(/\r?\n/)) {
      const i = line.indexOf(':');
      if (i < 0 || line.trim().startsWith('#')) continue;
      const key = line.slice(0, i).trim();
      let value = line.slice(i + 1).trim();
      if (/^\[.*\]$/.test(value)) {
        value = value.slice(1, -1).split(',').map((v) => v.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
      } else {
        value = value.replace(/^["'](.*)["']$/, '$1');
        if (value === 'true') value = true;
        else if (value === 'false') value = false;
      }
      data[key] = value;
    }
    return { data, body: text.slice(m[0].length) };
  }

  function parsePost(text, filename) {
    const { data, body } = parseFrontmatter(text);
    const slug = filename.replace(/\.md$/, '');
    const title = data.title || slug.replace(/[-_]/g, ' ');
    let md = body.trim();

    // Most posts repeat their title as a "# Heading" on the first line; the page already shows it.
    const lead = /^#\s+(.+)\r?\n?/.exec(md);
    if (lead && (norm(title).includes(norm(lead[1])) || norm(lead[1]).includes(norm(title)))) {
      md = md.slice(lead[0].length).trim();
    }

    const tags = Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : [];
    return {
      slug, filename, title, md, tags,
      date: data.date || '',
      image: data.image || null,
      embed: data.embed || null,
      embedType: data.embedType || null,
      draft: data.draft === true,
      excerpt: excerpt(md),
    };
  }

  // In-post headings sit one level below the page title (# becomes h2, and so on).
  if (window.marked) {
    marked.use({
      gfm: true,
      walkTokens(t) { if (t.type === 'heading') t.depth = Math.min(t.depth + 1, 6); },
    });
  }

  const render = (md) => (window.marked ? marked.parse(md) : `<p>${esc(md)}</p>`);

  function excerpt(md, max = 180) {
    const div = document.createElement('div');
    div.innerHTML = render(md);
    const p = [...div.querySelectorAll('p')].map((el) => el.textContent.trim()).find((t) => t.length > 0) || '';
    if (p.length <= max) return p;
    return p.slice(0, p.lastIndexOf(' ', max)).replace(/[,.;:]$/, '') + '…';
  }

  // ---------- Media ----------

  function mediaInfo(url, type) {
    if (!url) return null;
    let u;
    try { u = new URL(url); } catch { return null; }
    const host = u.hostname.replace(/^www\./, '');
    if (type === 'youtube' || host === 'youtube.com' || host === 'youtu.be' || host === 'm.youtube.com') {
      const id = host === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v') || u.pathname.split('/').pop();
      return id && { kind: 'video', src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`, thumb: `https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg` };
    }
    if (type === 'vimeo' || host === 'vimeo.com') {
      const id = u.pathname.split('/').filter(Boolean).pop();
      return id && { kind: 'video', src: `https://player.vimeo.com/video/${encodeURIComponent(id)}` };
    }
    if (type === 'spotify' || host === 'open.spotify.com') {
      return { kind: 'audio', src: `https://open.spotify.com/embed${u.pathname}`, spotify: true };
    }
    return { kind: 'video', src: url };
  }

  function embedHtml(post) {
    const m = mediaInfo(post.embed, post.embedType);
    if (!m) return '';
    return `<div class="embed${m.spotify ? ' spotify' : ''}"><iframe src="${esc(m.src)}" title="${esc(post.title)}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
  }

  /**
   * The picture or player shown with a post. On lists (preview: true) a YouTube video
   * starts as its still with a play button and only loads the player when clicked,
   * so a page of posts stays quick; images link to the post.
   */
  function mediaHtml(post, { preview = false } = {}) {
    const m = mediaInfo(post.embed, post.embedType);
    if (m && preview && m.thumb) {
      return `<button type="button" class="embed facade" data-src="${esc(m.src)}?autoplay=1" data-title="${esc(post.title)}" aria-label="Play video: ${esc(post.title)}">
        <img src="${esc(m.thumb.replace('mqdefault', 'hqdefault'))}" alt="" loading="lazy"><span class="play" aria-hidden="true"></span></button>`;
    }
    if (m) return embedHtml(post);
    if (!post.image) return '';
    const img = `<img src="${esc(post.image)}" alt="" loading="lazy">`;
    return preview ? `<a href="${postUrl(post)}" tabindex="-1" aria-hidden="true">${img}</a>` : img;
  }

  // Clicking a video still swaps in the real player.
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.facade');
    if (!btn) return;
    const box = document.createElement('div');
    box.className = 'embed';
    box.innerHTML = `<iframe src="${esc(btn.dataset.src)}" title="${esc(btn.dataset.title)}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    btn.replaceWith(box);
  });

  // ---------- Tag sidebar ----------

  /** Fill #tags with every tag and its post count. Pass the tag being shown to highlight it. */
  async function renderTags(active = '') {
    const box = document.getElementById('tags');
    if (!box) return;
    try {
      const posts = await loadPosts();
      const counts = new Map();
      for (const t of posts.flatMap((p) => p.tags)) counts.set(t, (counts.get(t) || 0) + 1);
      box.innerHTML = [...counts]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([t, n]) => `<a href="${tagUrl(t)}"${t.toLowerCase() === active.toLowerCase() ? ' class="active" aria-current="true"' : ''}>${esc(t)}<span class="n">${n}</span></a>`)
        .join('');
    } catch {
      box.textContent = '';
    }
  }

  // ---------- Links ----------

  const postUrl = (post) => `post.html?slug=${encodeURIComponent(post.slug)}`;
  const tagUrl = (tag) => `index.html?tag=${encodeURIComponent(tag)}`;
  const tagLinks = (tags) => tags.map((t) => `<a href="${tagUrl(t)}">${esc(t)}</a>`).join(' · ');

  function metaLine(post, dateStyle = 'long') {
    return [formatDate(post.date, dateStyle), tagLinks(post.tags)].filter(Boolean).join(' · ');
  }

  return { loadPosts, parseDate, formatDate, esc, render, embedHtml, mediaHtml, renderTags, postUrl, tagUrl, tagLinks, metaLine };
})();
