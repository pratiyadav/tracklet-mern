# Tracklet

Tracklet is a small job application tracker built with MongoDB, Express, React, and Node.js. It solves a common job-search problem: details about roles, follow-ups, and deadlines end up scattered across tabs and notes. Tracklet keeps them in one pipeline with a clear next action for each opportunity.

## Features and workflow

1. Add a company and role, then optionally record the job link, location, notes, next step, and follow-up date.
2. Move an application through **Wishlist → Applied → Interview → Offer / Rejected** directly from its card.
3. Search by company or role and filter by status. The overview shows total, active, interview, and offer counts.
4. Edit details or delete an application with a confirmation step. Overdue follow-up dates are highlighted.

The UI includes empty, loading, and error states. Input is validated on the server; the form displays field errors returned by the API.

## Technology and architecture

| Layer    | Technology                                         | Responsibility                                  |
| -------- | -------------------------------------------------- | ----------------------------------------------- |
| Frontend | React 19, Vite 7, CSS                              | Form, dashboard, cards, filtering, API requests |
| API      | Node.js, Express 4                                 | REST endpoints, validation, error responses     |
| Data     | MongoDB, Mongoose 9                                | Persistent application records                  |
| Tests    | Node test runner, Supertest, MongoDB Memory Server | Utility and API/database integration tests      |

```text
client/src/App.jsx       React page and application workflows
client/src/api.js         Fetch wrapper and API error handling
client/src/utils.js       Filters and date formatting
server/src/app.js         Express routes and error handler
server/src/validation.js  Request validation
server/src/models/        Mongoose schema
server/test/              API and database tests
```

The browser calls `/api/applications`; Vite proxies `/api` to the Express server during development. Express validates requests before Mongoose reads or writes MongoDB. This is a personal single-user app; authentication and multi-user isolation are outside the scope of this small assessment.

## Setup and run

Prerequisites: **Node.js 22+**, npm, and MongoDB 8 (local, Docker, or a MongoDB Atlas connection).

```bash
git clone https://github.com/pratiyadav/tracklet-mern.git
cd tracklet-mern
npm install
npm run install:all
```

Copy `server/.env.example` to `server/.env`. Its default URI points to local MongoDB on port 27017. Set `MONGODB_URI` to your own connection string if using Atlas. Never commit `.env`.

For a local Docker database, run:

```bash
docker compose up -d
```

Start the frontend and backend together:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API runs on `http://localhost:4000`. If MongoDB is not running, the API exits with a connection error; start MongoDB and rerun the command.

For a quick demonstration without your own database, run `npm run demo --prefix server` and `npm run dev --prefix client` in separate terminals. The demo uses a temporary in-memory MongoDB database and four fictional applications. Data disappears when the demo server stops; the first run may download a MongoDB binary.

## API

| Method | Endpoint                                       | Purpose                                     |
| ------ | ---------------------------------------------- | ------------------------------------------- |
| GET    | `/api/health`                                  | Database connection status (`200` or `503`) |
| GET    | `/api/applications?status=Applied&search=acme` | List, filter, and search                    |
| POST   | `/api/applications`                            | Create                                      |
| PATCH  | `/api/applications/:id`                        | Update one or more fields                   |
| DELETE | `/api/applications/:id`                        | Delete                                      |

Create example:

```json
{
  "company": "Acme",
  "role": "Software Developer",
  "status": "Applied",
  "nextStep": "Follow up with recruiter",
  "dueDate": "2026-12-30"
}
```

Successful creates return `201` and `{ "application": ... }`. Invalid input returns `400` with an `error` and field-level `details`; missing IDs return `404`.

## Testing

```bash
npm test
npm run build
```

The backend tests cover database health, create, list/search/filter, update, delete, database persistence, invalid input, and missing records. They use MongoDB Memory Server and may download a MongoDB binary on first run. The frontend tests cover filtering and date formatting. The production build verifies that the React app bundles cleanly.

## Demonstration

![Tracklet dashboard with four example applications](docs/tracklet-dashboard.png)

The screenshot uses the temporary demo database. The live workflow was checked in a browser: create an application, change its status, search for it, edit its notes, and delete it with confirmation.

## AI development experience: Code0

I used Code0 v2.3.4 in VS Code after indexing the committed repository. Its local index reported 25 files and five Express routes. These are the activities I completed with the extension:

| Activity                   | How Code0 helped                                                                                                                                       | Independent check and outcome                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database model review      | The Files view located `server/src/models/Application.js` under the API source tree.                                                                   | I read the Mongoose schema and ran the create/update/delete integration test against MongoDB Memory Server. The model supported the intended fields and writes.              |
| API flow and test coverage | The Functions view showed five Express routes and traced the API source through validation and the model. Seeing `/api/health` exposed a missing test. | I read its handler, added a health-response test and an invalid-status assertion, then reran the backend suite. All four test groups passed.                                 |
| Module dependency review   | The Graph view showed the dependency from `server/src` to `server/src/models`.                                                                         | I checked the imports in `app.js` and `validation.js`, then verified database operations through Supertest. The route, validation, and model boundaries matched the diagram. |
| Git review                 | Git Tree showed `main` tracking `origin/main`, a clean working tree, and the application and README commits.                                           | I checked `git status` and `git ls-remote` directly. The public repository's `main` branch matched the local commit.                                                         |

I also tried a Code0 chat review of API validation. Its OpenRouter provider was not connected, so it returned no review; none of the findings above are attributed to that failed chat.

## Known limitations

- This is a single-user local app with no sign-in.
- The dashboard loads all records and filters them in the browser. The API also supports server-side filtering, but pagination is not yet implemented for large datasets.
- Follow-up dates are reminders in the UI; the app does not send notifications.
