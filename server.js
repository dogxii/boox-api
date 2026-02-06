const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Load .env file if it exists
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
      line = line.trim();
      if (!line || line.startsWith('#')) return;
      const eqIndex = line.indexOf('=');
      if (eqIndex === -1) return;
      const key = line.slice(0, eqIndex).trim();
      const value = line.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) {
        process.env[key] = value;
      }
    });
    console.log('✓ Loaded .env file');
  }
} catch (e) {
  // .env is optional
}

const PORT = process.env.PORT || 3000;

// MIME types for static files
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// Helper: create mock req/res for serverless function handlers
function createMockRes(res) {
  const mock = {
    _statusCode: 200,
    _headers: {},
    _body: null,

    status(code) {
      mock._statusCode = code;
      return mock;
    },

    setHeader(key, value) {
      mock._headers[key.toLowerCase()] = value;
    },

    json(data) {
      mock._headers['content-type'] = mock._headers['content-type'] || 'application/json; charset=utf-8';
      mock._body = JSON.stringify(data, null, 2);
      mock._flush(res);
    },

    send(body) {
      mock._body = body;
      mock._flush(res);
    },

    end() {
      mock._body = '';
      mock._flush(res);
    },

    _flush(res) {
      res.writeHead(mock._statusCode, mock._headers);
      res.end(mock._body);
    },
  };
  return mock;
}

function createMockReq(method, pathname, query) {
  return {
    method,
    url: pathname,
    query,
    headers: {},
  };
}

// Route matching
function matchRoute(pathname) {
  // /api → api/index.js
  if (pathname === '/api' || pathname === '/api/') {
    return { handler: './api/index.js', params: {} };
  }

  // /api/stats-card → api/stats-card.js
  if (pathname === '/api/stats-card') {
    return { handler: './api/stats-card.js', params: {} };
  }

  // /api/badge/:metric → api/badge/[metric].js
  const badgeMatch = pathname.match(/^\/api\/badge\/([a-z-]+)$/);
  if (badgeMatch) {
    return { handler: './api/badge/[metric].js', params: { metric: badgeMatch[1] } };
  }

  return null;
}

// Parse query string
function parseQuery(search) {
  const params = {};
  if (!search) return params;
  const sp = new URLSearchParams(search);
  for (const [key, value] of sp) {
    params[key] = value;
  }
  return params;
}

// Serve static files from public/
function serveStatic(pathname, res) {
  // Default to index.html
  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  }

  const filePath = path.join(__dirname, 'public', pathname);

  // Security: prevent directory traversal
  const resolved = path.resolve(filePath);
  const publicDir = path.resolve(path.join(__dirname, 'public'));
  if (!resolved.startsWith(publicDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

// Create server
const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url);
  const pathname = parsed.pathname;
  const query = parseQuery(parsed.search);
  const method = req.method;

  // Log request
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[${timestamp}] ${method} ${pathname}`);

  // Try API routes first
  const route = matchRoute(pathname);
  if (route) {
    try {
      // Clear require cache in dev mode for hot reload
      const handlerPath = path.resolve(__dirname, route.handler);
      delete require.cache[handlerPath];

      const handler = require(handlerPath);
      const mockReq = createMockReq(method, pathname, { ...query, ...route.params });
      const mockRes = createMockRes(res);

      await handler(mockReq, mockRes);
    } catch (err) {
      console.error(`Error handling ${pathname}:`, err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // Serve static files
  serveStatic(pathname, res);
});

server.listen(PORT, () => {
  console.log('');
  console.log('  ┌──────────────────────────────────────┐');
  console.log('  │                                      │');
  console.log(`  │   📖 Boox Reading Stats Server       │`);
  console.log(`  │   Local:  http://localhost:${PORT}        │`);
  console.log('  │                                      │');
  console.log('  ├──────────────────────────────────────┤');
  console.log('  │  Routes:                             │');
  console.log(`  │   /           → Homepage             │`);
  console.log(`  │   /api        → JSON API             │`);
  console.log(`  │   /api/stats-card → SVG Stats Card   │`);
  console.log(`  │   /api/badge/:metric → SVG Badge     │`);
  console.log('  │                                      │');
  console.log('  └──────────────────────────────────────┘');
  console.log('');

  if (!process.env.BOOX_TOKEN) {
    console.warn('  ⚠️  BOOX_TOKEN is not set!');
    console.warn('  Create a .env file with: BOOX_TOKEN=your_token_here');
    console.warn('');
  }
});
