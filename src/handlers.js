const crypto = require('crypto');
const storage = require('./storage');
const { BadRequestError, sendJson, sendNoContent, sendError, parseBody, validateSong } = require('./utils');

function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      fullName: 'Naumkin David',
      group: 'SE-2534',
      variant: 7,
      resource: 'songs',
      endpoints: [
        'GET /',
        'GET /api/songs',
        'GET /api/songs?artist=<value>',
        'GET /api/songs/:id',
        'POST /api/songs',
        'PUT /api/songs/:id',
        'PATCH /api/songs/:id',
        'DELETE /api/songs/:id'
      ]
    }
  });
}

async function listSongs(req, res, parsedUrl) {
  const songs = await storage.readAll();
  const artistFilter = parsedUrl.searchParams.get('artist');
  const genreFilter = parsedUrl.searchParams.get('genre');
  let result = songs;
  if(artistFilter != null){
    result = result.filter((s)=> typeof s.artist === 'string' && s.artist.toLowerCase() === artistFilter.trim().toLowerCase());
  }
  if(genreFilter != null){
    result = result.filter((s)=> typeof s.genre === 'string' && s.genre.toLowerCase() === genreFilter.trim().toLowerCase());
  }
  sendJson(res, 200, { count: result.length, data: result });
}

async function getSongById(req, res, id) {
  const songs = await storage.readAll();
  const song = songs.find((s) => s.id === id);
  if (!song) return sendError(res, 404, 'Song not found');

  sendJson(res, 200, { data: song });
}

async function parseAndValidate(req, res, partial) {
  let body;
  try {
    body = await parseBody(req);
  } catch (err) {
    if (err instanceof BadRequestError) {
      sendError(res, 400, err.message);
      return null;
    }
    throw err;
  }

  const { errors, data } = validateSong(body, { partial });
  if (errors.length > 0) {
    sendError(res, 400, 'Validation failed', errors);
    return null;
  }
  return data;
}

async function createSong(req, res) {
  const data = await parseAndValidate(req, res, false);
  if (!data) return;

  const now = new Date().toISOString();
  const newSong = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };

  const songs = await storage.readAll();
  songs.push(newSong);
  await storage.writeAll(songs);

  sendJson(res, 201, { data: newSong }, { Location: `/api/songs/${newSong.id}` });
}

async function replaceSong(req, res, id) {
  const songs = await storage.readAll();
  const index = songs.findIndex((s) => s.id === id);
  if (index === -1) return sendError(res, 404, 'Song not found');

  const data = await parseAndValidate(req, res, false);
  if (!data) return;

  const existing = songs[index];
  songs[index] = {
    id: existing.id,
    ...data,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString()
  };
  await storage.writeAll(songs);

  sendJson(res, 200, { data: songs[index] });
}

async function updateSong(req, res, id) {
  const songs = await storage.readAll();
  const index = songs.findIndex((s) => s.id === id);
  if (index === -1) return sendError(res, 404, 'Song not found');

  const data = await parseAndValidate(req, res, true);
  if (!data) return;

  const existing = songs[index];
  songs[index] = {
    ...existing,
    ...data,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString()
  };
  await storage.writeAll(songs);

  sendJson(res, 200, { data: songs[index] });
}

async function deleteSong(req, res, id) {
  const songs = await storage.readAll();
  const index = songs.findIndex((s) => s.id === id);
  if (index === -1) return sendError(res, 404, 'Song not found');

  songs.splice(index, 1);
  await storage.writeAll(songs);

  sendNoContent(res);
}

module.exports = {
  getInfo,
  listSongs,
  getSongById,
  createSong,
  replaceSong,
  updateSong,
  deleteSong
};