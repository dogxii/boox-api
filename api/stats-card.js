const { fetchReadingStats } = require('./_lib/boox');
const { renderStatsCard } = require('./_lib/stats-card');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const data = await fetchReadingStats();

    const {
      theme = 'light',
      hide_border,
      hide_books,
      title,
      lang = 'en',
      width,
    } = req.query;

    const options = {
      theme: String(theme),
      hideBorder: hide_border === 'true' || hide_border === '1',
      hideBooks: hide_books === 'true' || hide_books === '1',
      title: title ? String(title) : undefined,
      lang: String(lang),
      width: width ? parseInt(width, 10) : 420,
    };

    const svg = renderStatsCard(data, options);

    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');

    return res.status(200).send(svg);
  } catch (err) {
    console.error('Stats card error:', err.message);

    // Return a simple error SVG instead of JSON
    const errorSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="120" viewBox="0 0 420 120">
      <rect width="420" height="120" rx="8" fill="#fffdf9" stroke="#e8e0d4"/>
      <text x="210" y="55" font-family="Georgia, serif" font-size="14" fill="#c0392b" text-anchor="middle">Failed to load reading stats</text>
      <text x="210" y="78" font-family="Georgia, serif" font-size="11" fill="#999" text-anchor="middle">${err.message.length > 60 ? err.message.substring(0, 57) + '...' : err.message}</text>
    </svg>`;

    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(200).send(errorSvg);
  }
};
