# Support Ticket Management System

A MERN support-ticket dashboard with JWT sign-in, MongoDB persistence, and ticket data scoped to the logged-in user.

## Requirements

- Node.js 20.19+ (or a current Node.js LTS release)
- npm
- MongoDB running locally, or a MongoDB connection URI

## Run from VS Code (Windows)

Install Node.js/npm and make sure MongoDB is running locally, or have a MongoDB connection URI ready. Open the repository root folder (`Support-Ticket-Management-System`) in VS Code. Open the integrated terminal with **Terminal → New Terminal** (or `` Ctrl+Shift+` ``). The commands below use PowerShell, VS Code's usual Windows terminal.

### Configure and start the backend

In the first VS Code terminal:

```powershell
cd Backend
Copy-Item .env.example .env
```

Open `Backend/.env` in VS Code. Set `MONGODB_URI` to your MongoDB URI and replace the example `JWT_SECRET` with a private random value of at least 32 characters. Do not commit `.env`; it contains local configuration and secrets.

Install backend dependencies, create the demo account once, then start the API:

```powershell
npm install
npm run seed
npm start
```

Keep this terminal open. The API listens at `http://localhost:3000`. The default database URI uses a local MongoDB database named `support-ticket-management`.

### Start the frontend

Create a second VS Code terminal using **Terminal → New Terminal**. Make sure its current directory is the repository root (the folder containing `Backend` and `Frontend`); if the prompt is still inside `Backend`, run `cd ..` first. Then run:

```powershell
cd Frontend\Support-Ticket-Management-System
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Keep both terminals running. In development, Vite forwards `/api` requests to the backend at `http://localhost:3000`.

## Test login

The seed command creates this default account when it does not already exist:

- Email: `demo@supportdesk.com`
- Password: `Demo123!`

Override the test account with `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` in `Backend/.env` before running `npm run seed`. The seed command does not overwrite an existing account's password.

## API

See the [API reference](docs/API.md) for authentication, request and response examples, validation rules, and error responses.

## Database schema

The separate [MongoDB schema diagram](docs/database-schema.svg) shows the `users` and `tickets` collections and their ownership relationship.

![MongoDB database schema](docs/database-schema.svg)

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
