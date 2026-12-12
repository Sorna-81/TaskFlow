# TaskFlow — Smart Task and Deadline Management

TaskFlow is a full-stack MERN productivity app for organizing tasks, setting deadlines, and seeing progress at a glance. It uses a React/Vite client and an Express/Mongoose API, with per-user data access and JWT authentication stored in an HttpOnly cookie.

## Features

- Register and sign in with email and password; passwords are hashed with bcrypt.
- JWT session cookie is HttpOnly, SameSite protected in development, and Secure/SameSite=None in production.
- Protected dashboard, task list, and profile pages.
- User-specific create, read, update, and delete task endpoints.
- Dashboard totals for pending, in progress, complete, overdue, and completion percentage, with recent tasks and upcoming deadlines.
- Search by task title; filter by priority, status, and overdue state; sort by due date.
- Accessible task editor, delete confirmation, responsive navigation, loading/empty/error states, and success notifications.
- API security headers, same-origin checks for browser mutations, rate limits, validation, and credentialed CORS.

## Technology

**Client:** React 19, Vite, React Router, Axios, Lucide React, CSS  
**Server:** Node.js, Express 5, MongoDB, Mongoose, JWT, bcryptjs, dotenv, Helmet, express-rate-limit

## Architecture

The client uses React context for authentication and notifications, route guards for private pages, an Axios service configured for cookie credentials, and focused page/components for dashboard, tasks, profile, and forms.

The server is split into route → controller → service/model layers. Input validation is centralized in `validators/`; `requireAuth` verifies the signed cookie and loads a safe user projection; every task read/write includes both the task ID and authenticated user ID. `app.js` composes middleware and routes, while `server.js` validates configuration, connects to MongoDB, and starts the listener.

## Folder structure

```text
TaskFlow/
├── client/
│   ├── src/
│   │   ├── components/       # Layout, task table, dialogs, editor
│   │   ├── context/          # Auth and toast providers
│   │   ├── pages/            # Sign-in, dashboard, tasks, profile
│   │   ├── services/         # Axios API client
│   │   ├── App.jsx
│   │   └── App.css, index.css
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── .env.example              # Environment template
└── README.md
```

## Requirements

- Node.js 20.19+ (or 22.12+) and npm. Vite 8 requires a current Node release.
- MongoDB locally, or a MongoDB Atlas cluster.

## Install and run

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGODB_URI` to your local MongoDB connection string or Atlas connection string. Replace `JWT_SECRET` with a random secret of at least 32 characters. Keep `.env` private; it is ignored by Git.
3. Install dependencies if they are not already installed:

   ```powershell
   cd server
   npm install
   cd ..\client
   npm install
   ```

4. Run the API in a terminal:

   ```powershell
   cd server
   npm run dev
   ```

5. Run the Vite client in a second terminal:

   ```powershell
   cd client
   npm run dev
   ```

6. Open the Vite URL (normally `http://localhost:5173`). In development, Vite proxies `/api` requests to `http://localhost:5000`.

For production, set `NODE_ENV=production`, `CLIENT_URL` to the exact frontend origin, and use HTTPS. The production cookie is Secure and SameSite=None, so frontend and API hosting must use HTTPS. Deploy the frontend and API with the cookie domain/origin arrangement supported by your hosting provider.

## MongoDB Atlas setup

1. Create a free MongoDB Atlas project and cluster.
2. Create a database user with a strong password. Do not use the Atlas account password.
3. In **Network Access**, allow the IP address from which the API will connect. Avoid leaving broad network access enabled in production.
4. Choose **Connect → Drivers**, copy the Node.js connection URI, and replace the username, password, and database name. URL-encode special characters in the password.
5. Set the complete URI as `MONGODB_URI` in `server/.env`, for example:

   ```text
   MONGODB_URI=mongodb+srv://<db-user>:<password>@<cluster-host>/taskflow?retryWrites=true&w=majority
   ```

The API connects when it starts and exits with an explicit error if the URI or JWT secret is missing. Collections and indexes are created by Mongoose when the first records are written.

## Environment variables

| Variable | Required | Description |
|---|---:|---|
| `PORT` | No | API port; defaults to `5000` |
| `NODE_ENV` | No | Use `production` for deployed cookie settings |
| `MONGODB_URI` | Yes | MongoDB local or Atlas connection string |
| `JWT_SECRET` | Yes | Secret of at least 32 characters used to sign sessions |
| `CLIENT_URL` | No | Exact allowed client origin; defaults to `http://localhost:5173` |

## API

All successful API responses are JSON. Protected endpoints require the `taskflow_token` HttpOnly cookie issued by register/login. Error responses include a human-readable `message`; validation errors may also include field-specific `errors`.

### Authentication

| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | `{ "name": "Sam Lee", "email": "sam@example.com", "password": "at-least-8-chars" }`; creates account and session |
| `POST` | `/api/auth/login` | Public | `{ "email": "sam@example.com", "password": "..." }`; starts session |
| `POST` | `/api/auth/logout` | Public | Clears the session cookie |
| `GET` | `/api/auth/me` | Protected | Returns the signed-in user without password data |

### Tasks

Task fields: `title` (required, max 120), `description` (max 2,000), `priority` (`Low`, `Medium`, `High`), `status` (`Pending`, `In Progress`, `Completed`), and `dueDate` (valid date).

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/tasks` | Protected | List owned tasks; optional `search`, `priority`, `status`, `overdue=true`, and `sort=dueDate` or `sort=dueDate-desc` query parameters |
| `POST` | `/api/tasks` | Protected | Create a task from the task fields |
| `GET` | `/api/tasks/:id` | Protected | Fetch one owned task |
| `PATCH` | `/api/tasks/:id` | Protected | Update one or more task fields |
| `DELETE` | `/api/tasks/:id` | Protected | Delete one owned task |

### Dashboard

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/stats` | Protected | Returns `stats`, `recentTasks`, and `upcomingTasks` for the signed-in user |
| `GET` | `/api/health` | Public | Liveness check |

### Example request

After signing in in a browser, the browser automatically sends the HttpOnly cookie. For command-line testing, retain cookies between requests:

```text
POST http://localhost:5000/api/tasks
Content-Type: application/json

{
  "title": "Prepare project proposal",
  "description": "Outline milestones and share for review.",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2027-01-15T00:00:00.000Z"
}
```

## Validation and tests

Client production build and lint:

```powershell
cd client
npm run build
npm run lint
```

Backend tests (validation, filter construction, and HTTP API behavior with mocked persistence):

```powershell
cd server
npm test
```

The API uses a real MongoDB connection when run as a service. Automated API tests mock persistence so registration/login, CRUD, filters, ownership, and dashboard responses can be verified without Atlas credentials. For persisted local testing, configure `server/.env`, start the API and client, register an account, then create/edit/filter/complete/delete tasks in the UI. A second account can verify that task lists and dashboard figures remain isolated.

## Screenshots

Screenshots can be added here after launching the app, for example:

- Dashboard overview
- Task list and filters
- Registration and sign-in
- Profile and security details

## Known limitations

- There are no password reset, email verification, task sharing, recurring task, or notification delivery workflows.
- Profile details are currently read-only.
- Dashboard summaries are for the current account and do not provide historical reporting.
- A MongoDB instance/Atlas URI is required to run authenticated workflows; no demo data or insecure in-memory persistence is included.

## Internship evaluation notes

- **Authentication:** `server/src/services/authService.js` hashes passwords with bcrypt cost 12 and signs seven-day HS256 JWTs. `server/src/middleware/auth.js` verifies tokens and retrieves only safe user fields. The browser never reads the HttpOnly cookie.
- **Authorization:** Every task query scopes by `req.user.id`; the owner is assigned by the API, never trusted from the request body. Missing or foreign task IDs receive the same 404 response.
- **Validation:** `server/src/validators/index.js` validates and whitelists auth/task inputs before persistence. Mongoose schema constraints provide an additional layer.
- **Dashboard:** `server/src/controllers/dashboardController.js` calculates totals for the authenticated account and fetches the latest and nearest-due tasks.
- **Frontend data flow:** `client/src/services/api.js` enables cookie credentials; `AuthContext` loads `/auth/me`; `Protected` guards private routes. The task page maps its search/filter/sort state into API query parameters.
- **Security configuration:** `server/src/app.js` applies Helmet, limited JSON parsing, rate limiting, and exact-origin CORS. `server/.env.example` contains placeholders only.
