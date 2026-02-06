const { escapeXml, formatReadingTime, formatNumber, cleanBookTitle } = require('./utils');

/**
 * Generate a GitHub-style SVG stats card for reading statistics
 * Single column layout with decorative ring
 * @param {object} data - Reading stats data from Boox API
 * @param {object} options - Rendering options
 */
function renderStatsCard(data, options = {}) {
  const {
    theme = 'light',
    hideBorder = false,
    hideBooks = false,
    title,
    lang = 'en',
    width = 420,
  } = options;

  const themes = {
    light: {
      bg: '#fffdf9',
      border: '#e8e0d4',
      title: '#2c2c2c',
      text: '#434343',
      label: '#6b6b6b',
      accent: '#4c8c6e',
      icon: '#4c8c6e',
      dots: '#d4cdc4',
      subtle: '#9b9080',
    },
    dark: {
      bg: '#1a1b1e',
      border: '#2d2f34',
      title: '#e8e0d4',
      text: '#c8c0b4',
      label: '#8b8578',
      accent: '#6bba8a',
      icon: '#6bba8a',
      dots: '#3a3d44',
      subtle: '#6b6560',
    },
    dracula: {
      bg: '#282a36',
      border: '#44475a',
      title: '#f8f8f2',
      text: '#c8c8c2',
      label: '#8b8ea0',
      accent: '#50fa7b',
      icon: '#50fa7b',
      dots: '#44475a',
      subtle: '#6272a4',
    },
    nord: {
      bg: '#2e3440',
      border: '#3b4252',
      title: '#eceff4',
      text: '#d8dee9',
      label: '#81a1c1',
      accent: '#a3be8c',
      icon: '#a3be8c',
      dots: '#3b4252',
      subtle: '#616e88',
    },
    warm: {
      bg: '#faf6f0',
      border: '#e8ddd0',
      title: '#5c4a3a',
      text: '#6b5a4a',
      label: '#8b7a6a',
      accent: '#c07850',
      icon: '#c07850',
      dots: '#ddd0c0',
      subtle: '#a09080',
    },
    solarized: {
      bg: '#fdf6e3',
      border: '#eee8d5',
      title: '#073642',
      text: '#586e75',
      label: '#93a1a1',
      accent: '#268bd2',
      icon: '#268bd2',
      dots: '#eee8d5',
      subtle: '#93a1a1',
    },
  };

  const t = themes[theme] || themes.light;
  const cardTitle = title || (lang === 'zh' ? '阅读统计' : 'Reading Stats');

  const totalHours = Math.floor((data.totalTime || 0) / 1000 / 60 / 60);
  const readingTimeFmt = formatReadingTime(data.totalTime || 0, lang);

  const stats = lang === 'zh' ? [
    { icon: '⏱', label: '总阅读时长', value: readingTimeFmt },
    { icon: '📄', label: '阅读页数', value: formatNumber(data.pageCount || 0) },
    { icon: '📚', label: '在读书籍', value: String(data.read || 0) },
    { icon: '✅', label: '已读完', value: String(data.finished || 0) },
    { icon: '📝', label: '笔记数', value: String(data.noteCount || 0) },
    { icon: '📅', label: '阅读天数', value: String(data.readingDays || 0) },
  ] : [
    { icon: '⏱', label: 'Total Reading Time', value: readingTimeFmt },
    { icon: '📄', label: 'Pages Read', value: formatNumber(data.pageCount || 0) },
    { icon: '📚', label: 'Books Reading', value: String(data.read || 0) },
    { icon: '✅', label: 'Books Finished', value: String(data.finished || 0) },
    { icon: '📝', label: 'Notes', value: String(data.noteCount || 0) },
    { icon: '📅', label: 'Reading Days', value: String(data.readingDays || 0) },
  ];

  // Helper for truncation
  function truncate(str, maxW) {
    if (!str) return '';
    let w = 0;
    let res = '';
    for (const char of str) {
      w += (char.charCodeAt(0) > 255) ? 12 : 7;
      if (w > maxW) return res + '…';
      res += char;
    }
    return res;
  }

  // Layout Constants
  const paddingX = 25;
  const paddingY = 25;
  const rowHeight = 28;
  const statsStartY = 70;

  // Progress Ring Logic
  const maxHoursGoal = 500;
  const progress = Math.min(totalHours / maxHoursGoal, 1);
  const circumference = 2 * Math.PI * 20;
  const dashOffset = circumference * (1 - progress);

  // Recent Books Section
  let booksSvg = '';
  let contentHeight = statsStartY + (stats.length * rowHeight);

  const recentBooks = (data.recentFinished || []).slice(0, 3);

  if (!hideBooks && recentBooks.length > 0) {
    const booksHeaderY = contentHeight + 20; // Increased spacing from stats
    const bookRowH = 28;
    const booksHeader = lang === 'zh' ? '最近读完' : 'Recently Finished';

    booksSvg += `
      <g transform="translate(0, ${booksHeaderY})">
        <line x1="${paddingX}" y1="0" x2="${width - paddingX}" y2="0" stroke="${t.dots}" stroke-width="1" stroke-dasharray="4,4" opacity="0.6"/>
        <text x="${paddingX}" y="20" font-family="'Georgia', 'Noto Serif SC', serif" font-size="11" font-weight="600" fill="${t.subtle}" letter-spacing="0.5">${escapeXml(booksHeader)}</text>
      </g>
    `;

    recentBooks.forEach((book, i) => {
      // Increased vertical start position for books (45 instead of 26) to prevent overlap with header
      const y = booksHeaderY + 45 + (i * bookRowH);
      const rawTitle = cleanBookTitle(book.title, book.name);
      // Truncate title to fit left side (approx 65% of width)
      const titleStr = truncate(rawTitle, width * 0.6);

      let authorStr = '';
      if (book.author && book.author.length > 0) {
        // Truncate author to fit right side
        authorStr = truncate(book.author.join(', '), width * 0.25);
      }

      booksSvg += `
        <g transform="translate(0, ${y})">
          <text x="${paddingX + 4}" y="0" font-family="'Georgia', 'Noto Serif SC', serif" font-size="12" fill="${t.text}">
             <tspan fill="${t.subtle}" font-size="10" dx="-4">▪</tspan>
             <tspan dx="6">${escapeXml(titleStr)}</tspan>
          </text>
          ${authorStr ? `<text x="${width - paddingX}" y="0" font-family="'Georgia', 'Noto Serif SC', serif" font-size="10" fill="${t.subtle}" text-anchor="end" font-style="italic">${escapeXml(authorStr)}</text>` : ''}
        </g>
      `;
    });

    contentHeight = booksHeaderY + 45 + (recentBooks.length * bookRowH);
  }

  const height = contentHeight + 20; // Bottom padding

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-label="${escapeXml(cardTitle)}">
  <title>${escapeXml(cardTitle)}</title>

  <rect width="${width}" height="${height}" rx="8" fill="${t.bg}" stroke="${hideBorder ? 'none' : t.border}" stroke-width="1"/>

  <!-- Header -->
  <g transform="translate(${paddingX}, ${paddingY + 8})">
    <text font-family="'Georgia', 'Noto Serif SC', serif" font-size="16" font-weight="700" fill="${t.title}" letter-spacing="0.2">${escapeXml(cardTitle)}</text>
  </g>

  <!-- Progress Ring -->
  <g transform="translate(${width - 45}, 25)">
     <circle cx="0" cy="0" r="20" fill="none" stroke="${t.dots}" stroke-width="3" opacity="0.3"/>
     <circle cx="0" cy="0" r="20" fill="none" stroke="${t.accent}" stroke-width="3"
       stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}" stroke-linecap="round"
       transform="rotate(-90)" opacity="0.8"/>
     <text x="0" y="0" font-family="'SF Mono', 'Fira Code', monospace" font-size="8.5" fill="${t.accent}" text-anchor="middle" dominant-baseline="middle" font-weight="700">${totalHours}h</text>
  </g>

  <!-- Separator -->
  <line x1="${paddingX}" y1="48" x2="${width - paddingX}" y2="48" stroke="${t.dots}" stroke-width="1" opacity="0.5"/>

  <!-- Stats Rows -->
  <g transform="translate(0, ${statsStartY})">
    ${stats.map((s, i) => {
      const y = i * rowHeight;
      return `
        <g transform="translate(0, ${y})">
          <text x="${paddingX}" y="0" font-family="'Segoe UI Emoji', 'Apple Color Emoji', sans-serif" font-size="13">${s.icon}</text>
          <text x="${paddingX + 22}" y="0" font-family="'Georgia', 'Noto Serif SC', serif" font-size="13" fill="${t.label}">${escapeXml(s.label)}</text>
          <text x="${width - paddingX}" y="0" font-family="'SF Mono', 'Fira Code', 'Consolas', monospace" font-size="13" fill="${t.text}" font-weight="600" text-anchor="end">${escapeXml(s.value)}</text>
        </g>
      `;
    }).join('')}
  </g>

  ${booksSvg}

  <!-- Footer -->
  <g transform="translate(${width / 2}, ${height - 8})">
    <text font-family="'Georgia', serif" font-size="8.5" fill="${t.subtle}" text-anchor="middle" opacity="0.4">Powered by Boox</text>
  </g>
</svg>`;
}

module.exports = { renderStatsCard };
