const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const songsRouter = require('./routes/songs.routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());
app
  .route('/')
  .get((req, res) => {
    res.status(200).json({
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
  })
  .all((req, res) => {
    res.set('Allow', 'GET');
    res.status(405).json({
      error: {
        status: 405,
        message: 'Method not allowed'
      }
    });
  });

app.use('/api/songs', songsRouter);
app.use(notFound);
app.use(errorHandler);

module.exports = app;