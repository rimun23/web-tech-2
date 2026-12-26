const express = require('express');
const songsController = require('../controllers/songs.controller');
const songsModel = require('../models/songs.model');
const validate = require('../middleware/validate');

const router = express.Router();

function methodNotAllowed(allowedMethods) {
  return (req, res) => {
    res.set('Allow', allowedMethods);
    res.status(405).json({
      error: {
        status: 405,
        message: 'Method not allowed'
      }
    });
  };
}

router
  .route('/')
  .get(songsController.getAllSongs)
  .post(validate(songsModel.validate), songsController.createSong)
  .all(methodNotAllowed('GET, POST'));

router
  .route('/:id')
  .get(songsController.getSongById)
  .put(validate(songsModel.validate), songsController.replaceSong)
  .patch(validate(songsModel.validate), songsController.updateSong)
  .delete(songsController.deleteSong)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;