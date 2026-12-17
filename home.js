// Home page: every post, grouped by year, with search and tag filtering.

(() => {
  const list = document.getElementById('posts');
  const search = document.getElementById('search');
  const filterLine = document.getElementById('filter');
  const { esc } = Blog;
  let posts = [];

  const state = () => {
    const p = new URLSearchParams(location.search);
    return { tag: p.get('tag') || '', q: p.get('q') || '' };
  };

  function setState({ tag, q }, push) {
    const p = new URLSearchParams();
    if (tag) p.set('tag', tag);
    if (q) p.set('q', q);
    const url = location.pathname + (p.toString() ? `?${p}` : '');
    history[push ? 'pushState' : 'replaceState'](null, '', url);
    draw();
  }

  function matches(post, { tag, q }) {
    if (tag && !post.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return false;
    if (!q) return true;
    const hay = `${post.title} ${post.excerpt} ${post.tags.join(' ')} ${post.md}`.toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
  }

  function entry(post) {
    return `<li class="entry">
      ${Blog.thumbHtml(post)}
      <div class="body">
        <h3><a href="${Blog.postUrl(post)}">${esc(post.title)}</a></h3>
        ${post.excerpt ? `<p>${esc(post.excerpt)}</p>` : ''}
        <div class="links">${Blog.metaLine(post, 'short')}</div>
      </div>
    </li>`;
  }

  function draw() {
    const s = state();
    if (search.value !== s.q) search.value = s.q;

    if (s.tag) {
      filterLine.hidden = false;
      filterLine.innerHTML = `Tagged <strong>${esc(s.tag)}</strong> · <a href="index.html" data-clear>show all</a>`;
    } else {
      filterLine.hidden = true;
    }

    const shown = posts.filter((p) => matches(p, s));
    if (!shown.length) {
      list.innerHTML = `<p class="empty">No posts match${s.q ? ` “${esc(s.q)}”` : ''}.</p>`;
      return;
    }

    const byYear = new Map();
    for (const p of shown) {
      const y = Blog.parseDate(p.date).getFullYear() || 'Undated';
      if (!byYear.has(y)) byYear.set(y, []);
      byYear.get(y).push(p);
    }
    list.innerHTML = [...byYear]
      .map(([year, items]) => `<h2>${year}</h2><ul class="entries">${items.map(entry).join('')}</ul>`)
      .join('');
  }

  search.addEventListener('input', () => setState({ ...state(), q: search.value.trim() }, false));

  // Tag links and "show all" filter in place instead of reloading the page.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\/(index\.html)?$/.test(url.pathname)) return;
    if (!url.searchParams.has('tag') && !a.hasAttribute('data-clear')) return;
    e.preventDefault();
    setState({ tag: url.searchParams.get('tag') || '', q: a.hasAttribute('data-clear') ? '' : state().q }, true);
    window.scrollTo(0, 0);
  });
  window.addEventListener('popstate', draw);

  Blog.loadPosts()
    .then((all) => { posts = all; draw(); })
    .catch(() => {
      list.innerHTML = '<p class="status">Couldn’t load the list of posts from GitHub. Please try again in a few minutes.</p>';
    });
})();
