/**
 * Formatting and utility helpers for Boox reading stats
 */

/**
 * Format milliseconds into a human-readable time string
 * @param {number} ms - Time in milliseconds
 * @param {string} lang - Language ('en' or 'zh')
 * @returns {string}
 */
function formatReadingTime(ms, lang = 'en') {
  const totalSeconds = Math.floor(ms / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;

  if (lang === 'zh') {
    if (days > 0) {
      if (hours > 0) return `${days} 天 ${hours} 小时`;
      return `${days} 天`;
    }
    if (hours > 0) {
      if (minutes > 0) return `${hours} 小时 ${minutes} 分钟`;
      return `${hours} 小时`;
    }
    return `${minutes} 分钟`;
  }

  if (days > 0) {
    if (hours > 0) return `${days}d ${hours}h`;
    return `${days}d`;
  }
  if (hours > 0) {
    if (minutes > 0) return `${hours}h ${minutes}m`;
    return `${hours}h`;
  }
  return `${minutes}m`;
}

/**
 * Format milliseconds into short compact form for badges
 * @param {number} ms - Time in milliseconds
 * @returns {string}
 */
function formatTimeCompact(ms) {
  const totalHours = Math.floor(ms / 1000 / 60 / 60);
  if (totalHours >= 24) {
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }
  return `${totalHours}h`;
}

/**
 * Format total hours as a simple number string
 * @param {number} ms - Time in milliseconds
 * @returns {string}
 */
function formatTotalHours(ms) {
  const totalHours = Math.floor(ms / 1000 / 60 / 60);
  return `${formatNumber(totalHours)} hrs`;
}

/**
 * Format a large number with commas
 * @param {number} num
 * @returns {string}
 */
function formatNumber(num) {
  if (num === null || num === undefined) return '0';
  return num.toLocaleString('en-US');
}

/**
 * Format a date string into a readable format
 * @param {string} dateStr - ISO date string
 * @param {string} lang - Language ('en' or 'zh')
 * @returns {string}
 */
function formatDate(dateStr, lang = 'en') {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (lang === 'zh') {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Escape HTML/XML special characters
 * @param {string} str
 * @returns {string}
 */
function escapeXml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Extract clean book title from filename
 * @param {string} title - Raw title (may include file extension)
 * @param {string} name - Raw filename
 * @returns {string}
 */
function cleanBookTitle(title, name) {
  let t = title || name || 'Unknown';
  // Remove file extension
  t = t.replace(/\.(epub|mobi|pdf|azw3?|txt|djvu|cbz|cbr|fb2)$/i, '');
  // Remove Z-Library tag
  t = t.replace(/\s*\(Z-Library\)/gi, '');
  // Remove author in parentheses if it's at the end (common pattern)
  // But keep it if that's all we have
  const withoutAuthor = t.replace(/\s*\([^)]+\)\s*$/, '');
  if (withoutAuthor.length > 0) {
    t = withoutAuthor;
  }
  // Clean up special characters from filenames
  t = t.replace(/[_]/g, ' ').trim();
  return t;
}

/**
 * Get a metric value and formatted label
 * @param {object} data - Reading stats data
 * @param {string} metric - Metric key
 * @returns {{ label: string, value: string, color: string }}
 */
function getMetricInfo(data, metric) {
  const metrics = {
    'reading-time': {
      label: 'Reading Time',
      value: formatTotalHours(data.totalTime || 0),
      color: '#4c8c6e',
    },
    'pages': {
      label: 'Pages Read',
      value: formatNumber(data.pageCount || 0),
      color: '#6b7b8d',
    },
    'books': {
      label: 'Books',
      value: String(data.read || 0),
      color: '#8b6b4a',
    },
    'finished': {
      label: 'Finished',
      value: String(data.finished || 0),
      color: '#4a6b8b',
    },
    'notes': {
      label: 'Notes',
      value: String(data.noteCount || 0),
      color: '#7b6b8d',
    },
    'reading-days': {
      label: 'Reading Days',
      value: String(data.readingDays || 0),
      color: '#8d7b6b',
    },
  };

  return metrics[metric] || null;
}

module.exports = {
  formatReadingTime,
  formatTimeCompact,
  formatTotalHours,
  formatNumber,
  formatDate,
  escapeXml,
  cleanBookTitle,
  getMetricInfo,
};
