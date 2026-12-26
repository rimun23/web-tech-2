const songsModel = require('../models/songs.model');

async function getAllSongs(req, res) {
  const artistFilter = typeof req.query.artist === 'string' ? req.query.artist : undefined;
  const songs = await songsModel.findAll(artistFilter);

  res.status(200).json({
    count: songs.length,
    data: songs
  });
}

async function getSongById(req, res) {
  const song = await songsModel.findById(req.params.id);

  if (!song) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Song not found'
      }
    });
  }

  res.status(200).json({ data: song });
}

async function createSong(req, res) {
  const created = await songsModel.create(req.body);

  res
    .status(201)
    .set('Location', `/api/songs/${created.id}`)
    .json({ data: created });
}

async function replaceSong(req, res) {
  const replaced = await songsModel.replace(req.params.id, req.body);

  if (!replaced) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Song not found'
      }
    });
  }

  res.status(200).json({ data: replaced });
}

async function updateSong(req, res) {
  const updated = await songsModel.update(req.params.id, req.body);

  if (!updated) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Song not found'
      }
    });
  }

  res.status(200).json({ data: updated });
}

async function deleteSong(req, res) {
  const deleted = await songsModel.remove(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Song not found'
      }
    });
  }

  res.status(204).end();
}

module.exports = {
  getAllSongs,
  getSongById,
  createSong,
  replaceSong,
  updateSong,
  deleteSong
};