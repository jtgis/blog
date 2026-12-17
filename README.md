# jtgis - Minimal Blog

A clean, minimal blog built with pure HTML, CSS, and JavaScript. No frameworks, no build process - just simple, fast, and GitHub Pages compatible.

[The Blog](https://blog.jtgis.ca/)

## Features

- Markdown support - Write posts in Markdown (rendered with [marked](https://marked.js.org), bundled in `vendor/`)
- Video embeds - YouTube, Vimeo support
- Audio embeds - Spotify podcasts and music
- Image headers - Post images, shown full width on the home page; videos and podcasts play right from the home page
- Clean single reading column with a tag sidebar, works on any screen
- GitHub Pages ready - No build process needed
- Search, tag sidebar with post counts, 10 posts per page, older/newer links on each post
- Drafts - `draft: true` hides a post from the list
- Admin page - Statistics, every post with an edit link, and a post template

## Quick Start

1. **Fork this repository**
2. **Enable GitHub Pages** in repository settings (Source: Deploy from a branch → main)
3. **Create your first post** in the `posts/` folder
4. **Commit and push** - your blog is live!

*Note: No manifest file needed! The blog automatically discovers all `.md` files in the `posts/` folder.*

## Creating Posts

### Basic Post Structure

Create a new `.md` file in the `posts/` folder with frontmatter and content:

```markdown
---
title: "Your Post Title"
date: "2025-09-20"
tags: ["technology", "tutorial"]
---

# Your Content Here

Write your post content using **Markdown**!

- You can use lists
- **Bold text**
- *Italic text*
- [Links](https://example.com)

## Subheadings work too

More content here.
```

### Adding Images

Add a header image to your post:

```markdown
---
title: "Beautiful Landscapes"
date: "2025-09-20"
tags: ["photography", "nature"]
image: "https://upload.wikimedia.org/wikipedia/commons/b/bd/Olivetti-Valentine.jpg"
---

# Your post content here
```

### Adding YouTube Videos

Embed YouTube videos in your posts:

```markdown
---
title: "Check out this amazing video"
date: "2025-09-20"
tags: ["video", "tutorial"]
embed: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
embedType: "youtube"
---

# Your post content here
```

**Supported YouTube URL formats:**
- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`

### Adding Vimeo Videos

Embed Vimeo videos:

```markdown
---
title: "Creative Vimeo Content"
date: "2025-09-20"
tags: ["video", "creative"]
embed: "https://vimeo.com/123456789"
embedType: "vimeo"
---

# Your post content here
```

### Adding Spotify Content

Embed Spotify podcasts, songs, albums, or playlists:

```markdown
---
title: "Great Podcast Episode"
date: "2025-09-20"
tags: ["podcast", "audio"]
embed: "https://open.spotify.com/episode/08eeT2K3grjK7nnAU5N1WV?si=j5uPI0rfSQmGo7Myc9-WaQ"
embedType: "spotify"
---

# Your post content here
```

**Supported Spotify content:**
- Episodes: `https://open.spotify.com/episode/EPISODE_ID`
- Songs: `https://open.spotify.com/track/TRACK_ID`
- Albums: `https://open.spotify.com/album/ALBUM_ID`
- Playlists: `https://open.spotify.com/playlist/PLAYLIST_ID`

### Auto-Detection

The `embedType` is optional - the system will auto-detect based on the URL:

```markdown
---
title: "Auto-detected embed"
date: "2025-09-20"
tags: ["video"]
embed: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
# embedType automatically detected as "youtube"
---
```

## Frontmatter Reference

| Field | Required | Description | Example |
|-------|----------|-------------|---------|
| `title` | Yes | Post title | `"My Amazing Post"` |
| `date` | Yes | Publication date (YYYY-MM-DD) | `"2025-09-20"` |
| `tags` | No | Array of tags | `["tech", "tutorial"]` |
| `image` | No | Header image URL | `"https://example.com/image.jpg"` |
| `embed` | No | Video/audio embed URL | `"https://youtube.com/watch?v=..."` |
| `embedType` | No | Force embed type | `"youtube"`, `"vimeo"`, `"spotify"` |
| `draft` | No | Hide the post from the list (its link still works, for previewing) | `true` |

If the first line of a post is a `# Heading` that repeats the title, it is left out, since the page already shows the title. The first paragraph becomes the summary on the home page.

## Complete Example

Here's a full post example with all features:

```markdown
---
title: "The Ultimate Guide to Minimal Blogging"
date: "2025-09-20"
tags: ["blogging", "tutorial", "web-development"]
image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d"
embed: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
embedType: "youtube"
---

# Welcome to Minimal Blogging!

This post shows off all the features of this minimal blog system.

## Why Choose Minimal?

- **Fast loading** - No heavy frameworks
- **Easy to maintain** - Just markdown files
- **GitHub Pages ready** - Free hosting

## Creating Content

You can write in **Markdown** and include:

- Lists like this one
- *Italic text*
- **Bold text**
- [External links](https://github.com)
- `Inline code`

### Code Blocks

```javascript
function hello() {
    console.log("Hello, world!");
}
```

### Images in Content

![Sample Image](https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d)

That's it! Happy blogging!
```

## Admin Dashboard

Access the admin dashboard at `/admin.html` to:

- View blog statistics (total posts, tags, longest post)
- See all current posts
- Copy post templates with embed examples
- Quick access to create new posts on GitHub

## Publishing Workflow

1. **Create** a new `.md` file in `posts/`
2. **Add** frontmatter and content
3. **Commit** and push to GitHub
4. **Done!** Your post appears automatically

No build process, no manifest to update, no complex configuration. Just write and publish!

## Customization

### Styling
Edit `styles.css` to customize colors, fonts, and layout.

### Repository Settings
Set `REPO` at the top of `blog.js` to your repository:
```javascript
const REPO = 'YOUR_USERNAME/YOUR_REPO';
```

### How posts are loaded
The list of files in `posts/` comes from the GitHub API, so there is no manifest to update. Browsers keep that list for 10 minutes (and keep using the last list if GitHub can't be reached), so a new post can take up to 10 minutes to show for someone who already had the site open. The post files themselves are read from the site.

| File | What it does |
|------|--------------|
| `blog.js` | Loading, caching and parsing posts; shared by every page |
| `home.js` | Home page: list, search, tag filter |
| `post.js` | A single post |
| `admin.js` | Admin page |
| `styles.css` | All styling |

## License


MIT License - feel free to use this for any purpose.
