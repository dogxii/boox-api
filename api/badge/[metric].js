const { fetchReadingStats } = require('../_lib/boox');
const { getMetricInfo } = require('../_lib/utils');
const { makeBadge } = require('badge-maker');

module.exports = async function handler(req, res) {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { metric } = req.query;

    if (!metric) {
      const errorSvg = makeBadge({
        label: 'error',
        message: 'missing metric',
        color: 'red',
        style: 'flat',
      });
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      return res.status(400).send(errorSvg);
    }

    const data = await fetchReadingStats();
    const info = getMetricInfo(data, metric);

    if (!info) {
      const validMetrics = ['reading-time', 'pages', 'books', 'finished', 'notes', 'reading-days'];
      const errorSvg = makeBadge({
        label: 'error',
        message: `unknown metric: ${metric}`,
        color: 'red',
        style: 'flat',
      });
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      return res.status(404).send(errorSvg);
    }

    // Parse query parameters for badge customization
    const style = req.query.style || 'flat';
    const label = req.query.label || info.label;
    const color = req.query.color || info.color;
    const labelColor = req.query.labelColor || req.query.label_color || undefined;

    const badgeOptions = {
      label,
      message: info.value,
      color: color.replace(/^#/, ''),
      style,
    };

    if (labelColor) {
      badgeOptions.labelColor = labelColor.replace(/^#/, '');
    }

    const svg = makeBadge(badgeOptions);

    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).send(svg);
  } catch (err) {
    console.error('Badge endpoint error:', err.message);

    // Return an error badge SVG
    const errorSvg = makeBadge({
      label: 'boox',
      message: 'unavailable',
      color: 'red',
      style: req.query.style || 'flat',
    });

    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.status(500).send(errorSvg);
  }
};
