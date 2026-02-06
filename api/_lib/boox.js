const fetch = require('node-fetch');

const BOOX_API_URL = 'https://send2boox.com/api/1/statistics/readingInfo';

// Simple in-memory cache
let cache = {
  data: null,
  timestamp: 0,
};

const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

async function fetchReadingStats() {
  const now = Date.now();

  // Return cached data if still fresh
  if (cache.data && now - cache.timestamp < CACHE_TTL) {
    return cache.data;
  }

  const token = process.env.BOOX_TOKEN;
  if (!token) {
    throw new Error('BOOX_TOKEN environment variable is not set');
  }

  const response = await fetch(BOOX_API_URL, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Boox API responded with status ${response.status}`);
  }

  const json = await response.json();

  if (json.result_code !== 0) {
    throw new Error(`Boox API returned error: ${json.message}`);
  }

  // Update cache
  cache.data = json.data;
  cache.timestamp = now;

  return json.data;
}

function formatReadingTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

function formatReadingTimeShort(ms) {
  const totalHours = Math.floor(ms / 1000 / 60 / 60);
  if (totalHours >= 24) {
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return `${days}d ${hours}h`;
  }
  return `${totalHours}h`;
}

function formatReadingTimeHours(ms) {
  const totalHours = Math.floor(ms / 1000 / 60 / 60);
  return `${totalHours.toLocaleString()} hrs`;
}

function formatNumber(num) {
  return num.toLocaleString('en-US');
}

function getBookTitle(book) {
  if (book.title && !book.title.includes('/')) {
    // Remove file extensions
    return book.title.replace(/\.(epub|pdf|mobi|azw3|txt|fb2|djvu|cbz|cbr)$/i, '').trim();
  }
  if (book.name) {
    return book.name.replace(/\.(epub|pdf|mobi|azw3|txt|fb2|djvu|cbz|cbr)$/i, '').trim();
  }
  return 'Unknown';
}

function getBookAuthor(book) {
  if (Array.isArray(book.author) && book.author.length > 0) {
    return book.author.join(', ');
  }
  return null;
}

function cleanBookData(book) {
  return {
    title: getBookTitle(book),
    author: getBookAuthor(book),
    lastRead: book.lastDay || book.updatedAt,
  };
}

module.exports = {
  fetchReadingStats,
  formatReadingTime,
  formatReadingTimeShort,
  formatReadingTimeHours,
  formatNumber,
  getBookTitle,
  getBookAuthor,
  cleanBookData,
};
