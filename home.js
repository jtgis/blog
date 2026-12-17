// Home page: posts ten to a page, with their images and players, search and tag filtering.

(() => {
  const PER_PAGE = 10;
  const list = document.getElementById('posts');
  const pagination = document.getElementById('pagination');
  const search = document.getElementById('search');
  const filterLine = document.getElementById('filter');
  const { esc } = Blog;
  let posts = [];

  const state = () => {
    const p = new URLSearchParams(location.search);
    return { tag: p.get('tag') || '', q: p.get('q') || '', page: Math.max(1, parseInt(p.get('page'), 10) || 1) };
  };

  const urlFor = ({ tag, q, page }) => {
    const p = new URLSearchParams();
    if (tag) p.set('tag', tag);
    if (q) p.set('q', q);
    if (page > 1) p.set('page', page);
    return 'index.html' + (p.toString() ? `?${p}` : '');
  };

  function go(next, push) {
    history[push ? 'pushState' : 'replaceState'](null, '', urlFor(next));
    draw();
  }

  function matches(post, { tag, q }) {
    if (tag && !post.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return false;
    if (!q) return true;
    const hay = `${post.title} ${post.tags.join(' ')} ${post.md}`.toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
  }

  function card(post) {
    const media = Blog.mediaHtml(post, { preview: true });
    return `<article class="card">
      <h3><a href="${Blog.postUrl(post)}">${esc(post.title)}</a></h3>
      <div class="links">${Blog.metaLine(post)}</div>
      ${media ? `<div class="media">${media}</div>` : ''}
      ${post.excerpt ? `<p>${esc(post.excerpt)}</p>` : ''}
      <a class="more" href="${Blog.postUrl(post)}">Read more →</a>
    </article>`;
  }

  function draw() {
    const s = state();
    if (search.value !== s.q) search.value = s.q;
    Blog.renderTags(s.tag);

    filterLine.hidden = !s.tag;
    if (s.tag) filterLine.innerHTML = `Tagged <strong>${esc(s.tag)}</strong> · <a href="index.html" data-clear>show all</a>`;

    const shown = posts.filter((p) => matches(p, s));
    const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
    const page = Math.min(s.page, pages);

    if (!shown.length) {
      list.innerHTML = `<p class="empty">No posts match${s.q ? ` “${esc(s.q)}”` : ''}.</p>`;
      pagination.hidden = true;
      return;
    }

    list.innerHTML = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(card).join('');

    pagination.hidden = pages < 2;
    const link = (n, label, rel) => n >= 1 && n <= pages
      ? `<a class="button secondary" rel="${rel}" href="${urlFor({ ...s, page: n })}">${label}</a>`
      : `<span class="button secondary" aria-disabled="true">${label}</span>`;
    pagination.innerHTML = `${link(page - 1, '← Newer', 'prev')}<span>Page ${page} of ${pages}</span>${link(page + 1, 'Older →', 'next')}`;
  }

  search.addEventListener('input', () => go({ ...state(), q: search.value.trim(), page: 1 }, false));

  // Tag, page and "show all" links update the list in place instead of reloading.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\/(index\.html)?$/.test(url.pathname)) return;
    e.preventDefault();
    const p = url.searchParams;
    go({ tag: p.get('tag') || '', q: p.get('q') || '', page: parseInt(p.get('page'), 10) || 1 }, true);
    window.scrollTo(0, 0);
  });
  window.addEventListener('popstate', draw);

  Blog.loadPosts()
    .then((all) => { posts = all; draw(); })
    .catch(() => {
      list.innerHTML = '<p class="status">Couldn’t load the list of posts from GitHub. Please try again in a few minutes.</p>';
    });
})();
