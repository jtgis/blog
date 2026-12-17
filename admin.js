// Admin page: post statistics, every post (drafts included), and the post template.

(() => {
  const { esc } = Blog;
  Blog.renderTags();

  document.getElementById('copy').addEventListener('click', async (e) => {
    const text = document.getElementById('template').textContent;
    try {
      await navigator.clipboard.writeText(text);
      e.target.textContent = 'Copied';
    } catch {
      e.target.textContent = 'Select and copy the text below';
    }
    setTimeout(() => { e.target.textContent = 'Copy template'; }, 2000);
  });

  Blog.loadPosts({ drafts: true })
    .then((posts) => {
      const published = posts.filter((p) => !p.draft);
      const tags = [...new Set(published.flatMap((p) => p.tags))].sort();
      const longest = published.reduce((a, b) => (b.md.length > (a?.md.length ?? -1) ? b : a), null);

      document.getElementById('total-posts').textContent =
        published.length + (posts.length > published.length ? ` (and ${posts.length - published.length} draft)` : '');
      document.getElementById('total-tags').textContent = tags.length;
      document.getElementById('longest-post').innerHTML = longest
        ? `<a href="${Blog.postUrl(longest)}">${esc(longest.title)}</a> (${longest.md.length.toLocaleString()} characters)`
        : '–';
      document.getElementById('all-tags').innerHTML = Blog.tagLinks(tags) || '–';

      document.getElementById('current-posts').innerHTML = posts.map((p) => `
        <li class="entry"><div class="body">
          <h3><a href="${Blog.postUrl(p)}">${esc(p.title)}</a>${p.draft ? ' <span class="links">(draft)</span>' : ''}</h3>
          <div class="links">${esc(Blog.formatDate(p.date, 'short') || 'no date')} ·
            <a href="https://github.com/jtgis/blog/edit/main/posts/${encodeURIComponent(p.filename)}" target="_blank" rel="noopener">edit ${esc(p.filename)}</a></div>
        </div></li>`).join('');
    })
    .catch(() => {
      document.getElementById('current-posts').innerHTML = '<li class="status">Couldn’t load posts from GitHub.</li>';
    });
})();
