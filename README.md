# TaskFlow – Smart Task and Deadline Management System

TaskFlow is a full-stack MERN productivity application designed to help users organize tasks, manage deadlines, track progress, and improve productivity.

The application provides secure user authentication, personalized task management, dashboard analytics, task filtering, and deadline tracking through a responsive user interface.

---

## Features

### Authentication
- User registration and login with email and password.
- Secure password hashing using bcrypt.
- JWT-based authentication using HttpOnly cookies.
- Protected routes for authenticated users.
- Logout functionality.

### Task Management
- Create, view, update, and delete tasks.
- Set task titles, descriptions, priorities, statuses, and due dates.
- Search tasks by title.
- Filter tasks by priority and status.
- Identify overdue tasks.
- Sort tasks by due date.

### Dashboard
- View total tasks.
- Track pending, in-progress, and completed tasks.
- Monitor overdue tasks.
- View completion percentage.
- Display recent tasks and upcoming deadlines.

### User Interface
- Responsive dashboard and navigation.
- User profile page.
- Accessible task editor and delete confirmation.
- Loading, empty, and error states.
- Success notifications.

### Security
- Password hashing using bcrypt.
- JWT authentication.
- HttpOnly cookie-based sessions.
- User-specific task authorization.
- Input validation.
- Security headers using Helmet.
- Rate limiting and CORS configuration.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Routing | React Router |
| API Communication | Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Security | Helmet, express-rate-limit |
| Environment Configuration | dotenv |
| Icons | Lucide React |

---

## Project Architecture

```text
TaskFlow/
│
├── client/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # Authentication and toast providers
│   │   ├── pages/            # Sign-in, dashboard, tasks, profile
│   │   ├── services/         # Axios API client
│   │   ├── App.jsx
│   │   └── App.css
│   │
│   ├── vite.config.js
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── controllers/      # Request controllers
│   │   ├── middleware/       # Authentication and security
│   │   ├── models/           # Mongoose models
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic
│   │   ├── validators/       # Input validation
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── screenshots/
│   ├── Screenshot 2026-12-12 211546.png
│   ├── Screenshot 2026-12-12 211555.png
│   ├── Screenshot 2026-12-12 211602.png
│   └── Screenshot 2026-12-12 211610.png
│
├── .env.example
├── .gitignore
└── README.md
```

---

## Application Screenshots

### Screenshot 1

![TaskFlow Screenshot 1](./screenshots/Screenshot%202026-12-12%20211546.png)

### Screenshot 2

![TaskFlow Screenshot 2](./screenshots/Screenshot%202026-12-12%20211555.png)

### Screenshot 3

![TaskFlow Screenshot 3](./screenshots/Screenshot%202026-12-12%20211602.png)

### Screenshot 4

![TaskFlow Screenshot 4](./screenshots/Screenshot%202026-12-12%20211610.png)

---

## Requirements

Before running the application, install:

- Node.js 20.19+ or 22.12+
- npm
- MongoDB Community Server or MongoDB Atlas

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Sorna-81/TaskFlow.git
```

```bash
cd TaskFlow
```

### 2. Configure Environment Variables

Create a `.env` file inside the `server` directory using the provided `.env.example` template.

Example configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=your_random_secret_at_least_32_characters
CLIENT_URL=http://localhost:5173
```

Replace the JWT secret with a strong random secret.

**Important:** Never upload your actual `.env` file or secret credentials to GitHub.

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd client
npm install
```

### 5. Start the Backend Server

From the `server` directory:

```bash
npm run dev
```

The backend API normally runs at:

```text
http://localhost:5000
```

### 6. Start the Frontend

From the `client` directory, open another terminal:

```bash
npm run dev
```

The frontend normally runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser to use TaskFlow.

---

## Database Configuration

TaskFlow uses MongoDB for persistent data storage.

The application uses Mongoose to connect to MongoDB and manage database models.

You can configure either:

- Local MongoDB Community Server
- MongoDB Atlas

Set the MongoDB connection string in `server/.env` using the `MONGODB_URI` variable.

The backend connects to MongoDB when the server starts.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| PORT | No | Backend server port (default: 5000) |
| NODE_ENV | No | Application environment |
| MONGODB_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | Secret used to sign JWT tokens |
| CLIENT_URL | No | Frontend application URL |

---

## API Documentation

All API responses are returned in JSON format.

Protected endpoints require a valid authentication cookie.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/logout` | Logout the current user |
| GET | `/api/auth/me` | Get current user information |

### Task APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all tasks belonging to the user |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks/:id` | Get a specific task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Task listing supports search, priority, status, overdue, and due-date sorting query parameters.

### Dashboard APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Get dashboard statistics |
| GET | `/api/health` | Check API health |

---

## Testing and Validation

The application was tested to verify its main functionality.

### Frontend Testing
- Production build verification.
- ESLint checks.
- User interface and navigation verification.
- Registration and login workflow.
- Task creation, editing, and deletion.
- Responsive layout verification.

### Backend Testing
- User registration and login.
- Authentication and protected routes.
- Task CRUD operations.
- Task search and filtering.
- User-specific task ownership.
- Dashboard statistics.
- API response and error handling.

### Database Testing
- Verified MongoDB connection.
- Verified registration and task persistence.
- Checked user-specific data isolation.

### Automated Tests

The backend automated test suite covers:

- Authentication and registration workflows.
- Password validation and normalization.
- Long-password handling and legacy password hash migration.
- JWT authentication and token invalidation after logout.
- Task CRUD operations and user ownership.
- Task filtering and search.
- Strict due-date validation, including invalid calendar dates.
- API response and error handling.

**Test execution:**

```bash
cd server
npm test
```

**Latest result:** 5 tests passed, 0 failed.

The backend automated tests use mocked persistence for API testing. Real MongoDB integration was also checked separately during development.
---

## AI Development Assistance

AI tools were used during development to support implementation, code analysis, security improvements, and testing.

### Tools Used

- **GitHub Copilot:** Assisted during the initial application development.
- **CodeZero AI IDE (Copilot provider):** Used for the assessment-required AI-assisted development workflow.

### CodeZero Development Activities

1. **Project Architecture Analysis:** Used CodeZero to inspect the TaskFlow project structure, frontend and backend organization, database models, API routes, authentication flow, and major features.

2. **Security Review:** Used CodeZero to review the backend and identify security concerns, including bcrypt password-length limitations, JWT token validity after logout, and due-date validation.

3. **Security Improvement Planning:** Reviewed and approved a CodeZero-generated implementation plan covering password hash migration, JWT token revocation using token versioning, and strict due-date validation.

4. **Security Implementation:** Used the approved plan to implement the security improvements across authentication services, middleware, controllers, models, routes, and validators.

5. **Testing and Verification:** Used CodeZero to support test updates and verification. The backend test suite was executed successfully, with all 5 tests passing.

### Independent Verification

- Independently ran `npm test` in the server directory.
- Verified that all 5 backend tests passed with 0 failures.
- Reviewed the modified backend files and Git changes.
- Committed the verified security changes and pushed them to GitHub.
- Merged the security improvements into the `master` branch through a pull request.

AI-generated suggestions were reviewed and verified before being included in the project.
---

## Known Limitations

- Password reset and email verification are not implemented.
- Task sharing and collaboration are not available.
- Recurring tasks and notification delivery are not implemented.
- Profile details are currently read-only.
- Dashboard summaries do not provide historical reporting.
- A MongoDB instance or Atlas connection is required for authenticated workflows.

---

## Future Enhancements

- Password reset and email verification.
- Task reminders and notifications.
- Recurring task management.
- Team collaboration and task sharing.
- Advanced productivity analytics.
- Deployment with a production database.

---

## Developer

**Sorna Lakshmi B**

B.Tech – Information Technology

GitHub: https://github.com/Sorna-81

---

## License

This project is developed as part of a software development internship technical assessment.