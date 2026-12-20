const http = require('http');
const handlers = require('./handlers');
const { sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

async function route(req, res) {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = parsedUrl.pathname;
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }

  if (pathname === '/') {
    if (req.method === 'GET') return handlers.getInfo(req, res);
    return sendError(res, 405, 'Method not allowed', null, { Allow: 'GET' });
  }

  if (pathname === '/api/songs') {
    if (req.method === 'GET') return handlers.listSongs(req, res, parsedUrl);
    if (req.method === 'POST') return handlers.createSong(req, res);
    return sendError(res, 405, 'Method not allowed', null, { Allow: 'GET, POST' });
  }

  if (pathname.startsWith('/api/songs/')) {
    const rest = pathname.slice('/api/songs/'.length);
    if (!rest || rest.includes('/')) return sendError(res, 404, 'Route not found');

    let id;
    try {
      id = decodeURIComponent(rest);
    } catch {
      return sendError(res, 404, 'Route not found');
    }

    if (req.method === 'GET') return handlers.getSongById(req, res, id);
    if (req.method === 'PUT') return handlers.replaceSong(req, res, id);
    if (req.method === 'PATCH') return handlers.updateSong(req, res, id);
    if (req.method === 'DELETE') return handlers.deleteSong(req, res, id);

    return sendError(res, 405, 'Method not allowed', null, {
      Allow: 'GET, PUT, PATCH, DELETE'
    });
  }

  sendError(res, 404, 'Route not found');
}

const server = http.createServer(async (req, res) => {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();

  res.on('finish', () => {
    console.log(`[${timestamp}] ${req.method} ${req.url} ${res.statusCode} - ${Date.now() - startTime}ms`);
  });

  try {
    await route(req, res);
  } catch (err) {
    console.error('Unexpected server error:', err);
    if (!res.headersSent) {
      sendError(res, 500, 'Internal server error');
    } else {
      res.end();
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});