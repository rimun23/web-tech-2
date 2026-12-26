Name: Naumkin David
Group: SE-2534
Variant: 7 - songs
commands for run server:  npm install, npm start, npm run dev

Endpoints

GET / — API info
GET /api/songs — list songs (optional ?artist=<value>)
GET /api/songs/:id — get one song
POST /api/songs — create song (201)
PUT /api/songs/:id — replace song (200)
PATCH /api/songs/:id — partial update (200)
DELETE /api/songs/:id — delete song (204)

Architecture

A request first passes through global middleware in src/app.js: requestId sets X-Request-Id, logger records timing, and express.json() parses the JSON body. Next, src/routes/songs.routes.js runs validate on POST/PUT/PATCH using the model's rules and calls src/controllers/songs.controller.js. The controller calls src/models/songs.model.js for fs/promises storage and sends the JSON response, while unknown routes hit notFound and all errors go to errorHandler.

Ai tools used for readME and structuring the MVC layers