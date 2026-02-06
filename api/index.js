const { fetchReadingStats } = require('./_lib/boox');
const { formatReadingTime, formatTotalHours, formatNumber, cleanBookTitle } = require('./_lib/utils');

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
    const data = await fetchReadingStats();

    // Build a clean, enriched response
    const totalTimeMs = data.totalTime || 0;
    const recentBooks = (data.recentFinished || []).map((book) => ({
      title: cleanBookTitle(book.title, book.name),
      author: Array.isArray(book.author) && book.author.length > 0 ? book.author.join(', ') : null,
      lastRead: book.lastDay || book.updatedAt,
    }));

    const response = {
      status: 'ok',
      stats: {
        totalReadingTime: {
          ms: totalTimeMs,
          formatted: formatReadingTime(totalTimeMs),
          hours: formatTotalHours(totalTimeMs),
        },
        pageCount: data.pageCount || 0,
        pageCountFormatted: formatNumber(data.pageCount || 0),
        booksReading: data.read || 0,
        booksFinished: data.finished || 0,
        noteCount: data.noteCount || 0,
        readingDays: data.readingDays || 0,
        currentReadTime: data.currentReadTime || 0,
      },
      recentlyFinished: recentBooks,
    };

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=600, s-maxage=600, stale-while-revalidate=1200');
    return res.status(200).json(response);
  } catch (err) {
    console.error('Error fetching reading stats:', err.message);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch reading statistics',
    });
  }
};
