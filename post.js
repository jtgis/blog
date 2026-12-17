// Single post page: post.html?slug=post19

(() => {
  const article = document.getElementById('post');
  const pager = document.getElementById('pager');
  const { esc } = Blog;
  const slug = new URLSearchParams(location.search).get('slug') || '';

  function notFound(message) {
    document.title = 'Not found – jtgis';
    article.innerHTML = `<h1>Post not found</h1><p class="about">${esc(message)} <a href="index.html">See all posts</a>.</p>`;
  }

  function show(post, newer, older) {
    document.title = `${post.title} – jtgis`;
    const desc = document.createElement('meta');
    desc.name = 'description';
    desc.content = post.excerpt;
    document.head.append(desc);

    const media = post.embed
      ? Blog.embedHtml(post)
      : post.image ? `<img src="${esc(post.image)}" alt="">` : '';

    article.innerHTML = `
      <header class="post-header">
        <h1>${esc(post.title)}</h1>
        <div class="links">${Blog.metaLine(post)}</div>
      </header>
      ${media ? `<div class="media">${media}</div>` : ''}
      <div class="prose">${Blog.render(post.md)}</div>`;

    // Links to other sites open in a new tab.
    for (const a of article.querySelectorAll('.prose a[href^="http"]')) {
      if (new URL(a.href).origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; }
    }

    const link = (p, label, cls) => p
      ? `<a class="${cls}" href="${Blog.postUrl(p)}"><small>${label}</small>${esc(p.title)}</a>`
      : '';
    if (newer || older) {
      pager.innerHTML = link(older, '← Older', 'prev') + link(newer, 'Newer →', 'next');
      pager.hidden = false;
    }
  }

  Blog.renderTags();
  if (!slug) { notFound('No post was named in the link.'); return; }

  // Drafts open from a direct link (for previewing) but are left out of the older/newer links.
  Blog.loadPosts({ drafts: true })
    .then((all) => {
      const post = all.find((p) => p.slug === slug);
      if (!post) return notFound(`There is no post called “${slug}”.`);
      const posts = all.filter((p) => !p.draft);
      const i = posts.indexOf(post);
      show(post, i > 0 ? posts[i - 1] : null, i >= 0 ? posts[i + 1] : null);
    })
    .catch(() => {
      article.innerHTML = '<p class="status">Couldn’t load this post from GitHub. Please try again in a few minutes.</p>';
    });
})();
