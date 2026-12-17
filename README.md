# Support Ticket Management System

A MERN support-ticket dashboard with JWT sign-in, MongoDB persistence, and ticket data scoped to the logged-in user.

## Requirements

- Node.js 20.19+ (or a current Node.js LTS release)
- npm
- MongoDB running locally, or a MongoDB connection URI

## Setup

### 1. Configure and start the API

In PowerShell:

```powershell
cd Backend
Copy-Item .env.example .env
```

Edit `Backend/.env` if needed. Set `MONGODB_URI` to your MongoDB connection string. Before starting the API, replace `JWT_SECRET` with a private random value (at least 32 characters); the API needs it to sign login tokens. The example uses a local MongoDB database at `mongodb://127.0.0.1:27017/support-ticket-management`. Seeding the test account requires MongoDB but does not require `JWT_SECRET`.

Install dependencies and create the test account:

```powershell
npm install
npm run seed
```

Start the backend API:

```powershell
npm start
```

The API listens on `http://localhost:3000`. To use another frontend origin, update `FRONTEND_URL` in `Backend/.env`.

### 2. Start the frontend

Open another PowerShell terminal:

```powershell
cd Frontend\Support-Ticket-Management-System
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). In development, Vite forwards `/api` requests to the backend at `http://localhost:3000`.

## Test login

The seed command creates this default account when it does not already exist:

- Email: `demo@supportdesk.com`
- Password: `Demo123!`

Override the test account with `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` in `Backend/.env` before running `npm run seed`. The seed command does not overwrite an existing account's password.

## API

See the [API reference](docs/API.md) for authentication, request and response examples, validation rules, and error responses.

## Project layout

```text
Backend/
  Src/
    config/        MongoDB connection
    controllers/   Authentication and ticket handlers
    middleware/    JWT authentication
    models/        Mongoose user and ticket schemas
    routes/        Express API routes
    scripts/       Test-user seeding command
Frontend/
  Support-Ticket-Management-System/
    src/
      components/  Login, dashboard, and ticket dialogs
      services/    API client
```

## Checks

```powershell
# From Frontend\Support-Ticket-Management-System
npm run lint
npm run build
```

This project includes `.env.example` only; do not commit your real `.env` or production credentials.
