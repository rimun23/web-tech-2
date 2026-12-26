const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'songs.json');

async function readAll() {
  try {
    await fs.access(DATA_FILE);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
      return [];
    }
    throw err;
  }

  const raw = await fs.readFile(DATA_FILE, 'utf8');
  return raw.trim() ? JSON.parse(raw) : [];
}

async function writeAll(records) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
}

function validate(payload, { partial = false } = {}) {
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

async function findAll(artistFilter) {
  const songs = await readAll();

  if (typeof artistFilter === 'string') {
    const normalized = artistFilter.trim().toLowerCase();
    return songs.filter(
      (song) => typeof song.artist === 'string' && song.artist.toLowerCase() === normalized
    );
  }

  return songs;
}

async function findById(id) {
  const songs = await readAll();
  return songs.find((song) => song.id === id) || null;
}

async function create(data) {
  const songs = await readAll();
  const now = new Date().toISOString();

  const newSong = {
    id: crypto.randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now
  };

  songs.push(newSong);
  await writeAll(songs);
  return newSong;
}

async function replace(id, data) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);

  if (index === -1) {
    return null;
  }

  const existing = songs[index];
  const replaced = {
    id: existing.id,
    ...data,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString()
  };

  songs[index] = replaced;
  await writeAll(songs);
  return replaced;
}

async function update(id, data) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);

  if (index === -1) {
    return null;
  }

  const existing = songs[index];
  const updated = {
    ...existing,
    ...data,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString()
  };

  songs[index] = updated;
  await writeAll(songs);
  return updated;
}

async function remove(id) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);

  if (index === -1) {
    return false;
  }

  songs.splice(index, 1);
  await writeAll(songs);
  return true;
}

module.exports = {
  validate,
  findAll,
  findById,
  create,
  replace,
  update,
  remove
};