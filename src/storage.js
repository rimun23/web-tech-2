const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join('songs.json');

async function readAll() {
  try {
    await fs.access(DATA_FILE);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
      return [];
    }
    throw err;
  }

  const raw = await fs.readFile(DATA_FILE, 'utf8');
  return raw.trim() ? JSON.parse(raw) : [];
}

async function writeAll(records) {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
}

module.exports = { readAll, writeAll };