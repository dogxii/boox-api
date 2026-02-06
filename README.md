# 📖 Boox Reading Stats

A minimal, self-hosted reading statistics service powered by [Boox](https://send2boox.com) data. Display your reading stats anywhere with embeddable SVG cards and [Shields.io](https://shields.io)-quality badges.

## 📸 Preview

### Stats Card

Multiple themes available (`light`, `dark`, `dracula`, `nord`, `warm`, `solarized`):

```markdown
![Reading Stats](https://boox.dogxi.me/api/stats-card)
![Reading Stats](https://boox.dogxi.me/api/stats-card?theme=dark)
![Reading Stats](https://boox.dogxi.me/api/stats-card?theme=nord&lang=zh)
```

### Badges

All [Shields.io](https://shields.io) badge styles supported (`flat`, `flat-square`, `plastic`, `for-the-badge`, `social`):

```markdown
![Reading Time](https://boox.dogxi.me/api/badge/reading-time)
![Pages](https://boox.dogxi.me/api/badge/pages?style=for-the-badge)
![Books](https://boox.dogxi.me/api/badge/books?style=flat-square&color=blue)
```

## ✨ Features

- **📊 Stats Dashboard** — Beautiful, minimal homepage showing your reading statistics
- **🖼️ Stats Card** — GitHub-style SVG card with 6 themes, bilingual support
- **🛡️ Badges** — Shields.io-quality badges rendered locally via `badge-maker`, 5 styles
- **🔗 JSON API** — Clean REST endpoint for programmatic access
- **🌙 Dark Mode** — Auto-detects system preference, toggleable
- **⚡ Vercel-Ready** — Zero-config deployment to Vercel
- **🗄️ Caching** — In-memory cache with 10-minute TTL to respect upstream API

## 🚀 Quick Start

### 1. Clone

```sh
git clone https://github.com/YOUR_USERNAME/boox.git
cd boox
npm install
```

### 2. Configure

Create a `.env` file in the project root:

```
BOOX_TOKEN=your_bearer_token_here
```

To get your token: log in to [send2boox.com](https://send2boox.com), open browser DevTools → Network tab, find the `readingInfo` request, and copy the Bearer token from the Authorization header.

### 3. Run Locally

```sh
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 4. Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push your repo to GitHub
2. Import the project on [vercel.com](https://vercel.com)
3. Add the environment variable `BOOX_TOKEN` in Project Settings → Environment Variables
4. Deploy!

## 📡 API Reference

### `GET /api`

Returns reading statistics as structured JSON.

**Response:**

```json
{
  "status": "ok",
  "stats": {
    "totalReadingTime": {
      "ms": 1339606681,
      "formatted": "15d 12h",
      "hours": "372 hrs"
    },
    "pageCount": 86927,
    "pageCountFormatted": "86,927",
    "booksReading": 29,
    "booksFinished": 7,
    "noteCount": 44,
    "readingDays": 147,
    "currentReadTime": 0
  },
  "recentlyFinished": [
    {
      "title": "RefactoringUI",
      "author": null,
      "lastRead": "2025-10-23T02:28:56.937Z"
    }
  ]
}
```

---

### `GET /api/stats-card`

Returns a GitHub-style SVG stats card.

**Query Parameters:**

| Param         | Values                                             | Default | Description                  |
| ------------- | -------------------------------------------------- | ------- | ---------------------------- |
| `theme`       | `light` `dark` `dracula` `nord` `warm` `solarized` | `light` | Card color theme             |
| `lang`        | `en` `zh`                                          | `en`    | Language                     |
| `hide_border` | `true` / `false`                                   | `false` | Hide card border             |
| `hide_books`  | `true` / `false`                                   | `false` | Hide recently finished books |
| `title`       | any string                                         | —       | Custom card title            |
| `width`       | number                                             | `420`   | Card width in pixels         |

**Examples:**

```
/api/stats-card
/api/stats-card?theme=dark
/api/stats-card?theme=nord&lang=zh&hide_books=true
/api/stats-card?theme=warm&title=My%20Reading%20Journey&width=500
```

---

### `GET /api/badge/:metric`

Returns a Shields.io-quality SVG badge for a specific metric. Rendered locally using [`badge-maker`](https://www.npmjs.com/package/badge-maker).

**Available Metrics:**

| Metric             | Endpoint                  | Example Label             |
| ------------------ | ------------------------- | ------------------------- |
| Total Reading Time | `/api/badge/reading-time` | `Reading Time \| 372 hrs` |
| Pages Read         | `/api/badge/pages`        | `Pages Read \| 86,927`    |
| Books Reading      | `/api/badge/books`        | `Books \| 29`             |
| Books Finished     | `/api/badge/finished`     | `Finished \| 7`           |
| Notes Count        | `/api/badge/notes`        | `Notes \| 44`             |
| Reading Days       | `/api/badge/reading-days` | `Reading Days \| 147`     |

**Query Parameters:**

| Param        | Values                                                  | Default    | Description                 |
| ------------ | ------------------------------------------------------- | ---------- | --------------------------- |
| `style`      | `flat` `flat-square` `plastic` `for-the-badge` `social` | `flat`     | Badge style                 |
| `color`      | Hex or named color                                      | per metric | Right-side background color |
| `labelColor` | Hex or named color                                      | `grey`     | Left-side background color  |
| `label`      | any string                                              | per metric | Custom label text           |

**Examples:**

```
/api/badge/reading-time
/api/badge/reading-time?style=for-the-badge
/api/badge/pages?style=flat-square&color=blue
/api/badge/finished?label=Books%20Completed&color=brightgreen
```

## 📌 Embed Examples

### Stats Card in Markdown

```markdown
![Reading Stats](https://boox.dogxi.me/api/stats-card)
```

Dark theme:

```markdown
![Reading Stats](https://boox.dogxi.me/api/stats-card?theme=dark)
```

### Badges in Markdown

```markdown
![Reading Time](https://boox.dogxi.me/api/badge/reading-time)
![Pages](https://boox.dogxi.me/api/badge/pages)
![Books](https://boox.dogxi.me/api/badge/books)
![Finished](https://boox.dogxi.me/api/badge/finished)
![Notes](https://boox.dogxi.me/api/badge/notes)
![Reading Days](https://boox.dogxi.me/api/badge/reading-days)
```

### Badges in HTML

```html
<img src="https://boox.dogxi.me/api/badge/reading-time" alt="Reading Time" />
<img
  src="https://boox.dogxi.me/api/badge/pages?style=for-the-badge"
  alt="Pages"
/>
```

### For-the-Badge Style

```markdown
![Reading Time](https://boox.dogxi.me/api/badge/reading-time?style=for-the-badge)
```

### In GitHub Profile README

```markdown
## 📖 My Reading Stats

<a href="https://boox.dogxi.me">
  <img src="https://boox.dogxi.me/api/stats-card?theme=dark" alt="Reading Stats" />
</a>

![Reading Time](https://boox.dogxi.me/api/badge/reading-time?style=flat-square)
![Books](https://boox.dogxi.me/api/badge/books?style=flat-square)
![Pages](https://boox.dogxi.me/api/badge/pages?style=flat-square)
```

## 🏗️ Project Structure

```
boox/
├── api/
│   ├── index.js              # GET /api — JSON reading stats
│   ├── stats-card.js         # GET /api/stats-card — SVG stats card
│   ├── badge/
│   │   └── [metric].js       # GET /api/badge/:metric — SVG badges
│   └── _lib/
│       ├── boox.js           # Boox API client with caching
│       ├── utils.js          # Formatting & metric helpers
│       └── stats-card.js     # SVG stats card renderer
├── public/
│   └── index.html            # Dashboard homepage
├── server.js                 # Local dev server
├── vercel.json               # Vercel routing & caching config
├── package.json
└── README.md
```

## ⚙️ Configuration

| Environment Variable | Required | Description                     |
| -------------------- | -------- | ------------------------------- |
| `BOOX_TOKEN`         | ✅       | Bearer token from send2boox.com |

### Getting Your Boox Token

1. Open [send2boox.com](https://send2boox.com) in your browser
2. Log in to your account
3. Open DevTools (F12) → Network tab
4. Look for a request to `/api/1/statistics/readingInfo`
5. Copy the `Authorization: Bearer xxx` header value (the `xxx` part)

> ⚠️ The token has an expiration date. You'll need to refresh it periodically.

## 🎨 Themes

### Stats Card Themes

| Theme       | Preview                    |
| ----------- | -------------------------- |
| `light`     | Warm paper-white (default) |
| `dark`      | Dark charcoal              |
| `dracula`   | Dracula color scheme       |
| `nord`      | Arctic blue tones          |
| `warm`      | Earthy warm tones          |
| `solarized` | Solarized light            |

### Badge Styles

| Style           | Description                  |
| --------------- | ---------------------------- |
| `flat`          | Classic flat style (default) |
| `flat-square`   | Flat with square corners     |
| `plastic`       | Glossy plastic look          |
| `for-the-badge` | Large uppercase style        |
| `social`        | Social media style           |

## 📄 License

MIT

## 🐛 Troubleshooting

### Token Expired

If you see `Failed to load reading stats` or `unauthorized` errors:

1. Your Boox token has expired (typically after a few months)
2. Log in to [send2boox.com](https://send2boox.com) again
3. Extract the new Bearer token from DevTools → Network tab
4. Update the `BOOX_TOKEN` environment variable on Vercel

### Stats Not Updating

- The API uses a **10-minute cache** to avoid hitting Boox servers too frequently
- Wait 10 minutes and refresh, or restart your server to clear the cache
- Check that your Boox device has synced recently

### SVG Not Displaying

- Ensure the URL is correct and accessible
- Check browser console for CORS errors (shouldn't happen with proper Vercel config)
- Try opening the SVG URL directly in a new tab to see the raw response

### Local Development Issues

If `npm start` fails:

1. Make sure `.env` file exists with `BOOX_TOKEN=your_token`
2. Check Node.js version: requires Node 18+
3. Delete `node_modules` and `package-lock.json`, then run `npm install` again

## 🙏 Credits

- [Boox / ONYX](https://www.boox.com/) — E-ink reader & reading data
- [badge-maker](https://github.com/badges/shields/tree/master/badge-maker) — Badge rendering engine by Shields.io
- Deployed on [Vercel](https://vercel.com)
