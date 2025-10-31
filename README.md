# Anonymous Message Board

This is a simple full-stack JavaScript message board application (FCC project) that implements thread and reply functionality via a REST API.

This fork provides an in-memory implementation suitable for development and testing. It includes API endpoints that match the freeCodeCamp project requirements used by their functional tests.

## Features

- Create threads on boards (POST /api/threads/{board})
- View the 10 most recent threads with up to 3 replies each (GET /api/threads/{board})
- Report and delete threads (PUT /api/threads/{board}, DELETE /api/threads/{board})
- Create replies on threads (POST /api/replies/{board})
- View a single thread with all replies (GET /api/replies/{board})
- Report and delete replies (PUT /api/replies/{board}, DELETE /api/replies/{board})

> Notes: This project uses an in-memory store by default (no external database). Data will be lost when the server restarts. For production or persistent testing, integrate MongoDB and update `routes/api.js` accordingly.

## Quickstart (Windows)

1. Install dependencies

```bash
cd /d/Work/messageboard
npm install
```

2. Start the app

```bash
npm start
```

The app will be available on http://localhost:3000 by default.

## Running tests

Set `NODE_ENV` to `test` (without quotes) to run the functional tests automatically when the server starts. Example (Git Bash / bash on Windows):

```bash
export NODE_ENV=test
npm test
```

Or on PowerShell:

```powershell
$env:NODE_ENV = 'test'
npm test
```

The test suite is located at `tests/2_functional-tests.js` and validates thread and reply behaviors required by the freeCodeCamp project.

## Environment variables

- `PORT` - Port to run the server (default 3000)
- `NODE_ENV` - Set to `test` to run tests
- `DB` - (optional) Database connection string if you replace the in-memory store with a real DB

## Extending to use a database

To persist data across restarts, replace the in-memory store in `routes/api.js` with a MongoDB-backed implementation (e.g., using `mongoose` or the native `mongodb` driver). Update `package.json` and add any necessary migration scripts.

## Security

Basic security hardening is applied in `server.js` (Helmet and disabling `x-powered-by`). Add rate-limiting, input validation, and other production controls before deploying publicly.

## Project structure

- `server.js` - Express app and server bootstrap
- `routes/api.js` - API route handlers (threads & replies)
- `routes/fcctesting.js` - FCC testing utilities
- `tests/` - Mocha/Chai functional tests
- `views/` - Static HTML front-end

## Contact / Contribution

This repository is provided as a starting point for the freeCodeCamp Anonymous Message Board project. Contributions and improvements (DB integration, auth, validation) are welcome.

## License

MIT
