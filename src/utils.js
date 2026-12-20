class BadRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'BadRequestError';
  }
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload, null, 2));
}

function sendNoContent(res) {
  res.writeHead(204);
  res.end();
}

function sendError(res, statusCode, message, details = null, extraHeaders = {}) {
  const error = { status: statusCode, message };
  if (Array.isArray(details) && details.length > 0) {
    error.details = details;
  }
  sendJson(res, statusCode, { error }, extraHeaders);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return reject(new BadRequestError('Request body must be valid JSON'));

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return reject(new BadRequestError('Invalid JSON format'));
      }

      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return reject(new BadRequestError('Request body must be a JSON object'));
      }
      resolve(parsed);
    });
    req.on('error', reject);
  });
}

function validateSong(payload, { partial = false } = {}) {
  const errors = [];
  const data = {};

  const has = (key) => Object.prototype.hasOwnProperty.call(payload, key) && payload[key] !== undefined;

  if (!partial || has('title')) {
    if (payload.title === undefined || payload.title === null) {
      errors.push('title is required');
    } else if (typeof payload.title !== 'string') {
      errors.push('title must be a string');
    } else if (!payload.title.trim()) {
      errors.push('title cannot be empty');
    } else {
      data.title = payload.title.trim();
    }
  }

  if (!partial || has('artist')) {
    if (payload.artist === undefined || payload.artist === null) {
      errors.push('artist is required');
    } else if (typeof payload.artist !== 'string') {
      errors.push('artist must be a string');
    } else if (!payload.artist.trim()) {
      errors.push('artist cannot be empty');
    } else {
      data.artist = payload.artist.trim();
    }
  }

  if (has('genre')) {
    if (typeof payload.genre !== 'string') {
      errors.push('genre must be a string');
    } else if (!payload.genre.trim()) {
      errors.push('genre cannot be empty');
    } else {
      data.genre = payload.genre.trim();
    }
  }

  if (has('durationSec')) {
    if (typeof payload.durationSec !== 'number' || !Number.isInteger(payload.durationSec)) {
      errors.push('durationSec must be an integer');
    } else if (payload.durationSec <= 0) {
      errors.push('durationSec must be greater than 0');
    } else {
      data.durationSec = payload.durationSec;
    }
  }

  return { errors, data };
}

module.exports = {
  BadRequestError,
  sendJson,
  sendNoContent,
  sendError,
  parseBody,
  validateSong
};