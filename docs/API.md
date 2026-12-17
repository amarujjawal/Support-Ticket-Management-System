# Support Ticket Management System API

This document describes the HTTP API implemented by the backend.

## Base URL and setup

When running the API locally with its default configuration, use:

```text
http://localhost:3000
```

All routes are prefixed with `/api`. The frontend development server normally runs at `http://localhost:5173` and proxies `/api` requests to the backend; in Postman, send requests directly to the backend URL on port `3000`. If `PORT` is changed or the API is deployed, replace the base URL accordingly.

The backend API requires MongoDB and a configured `JWT_SECRET` to sign login tokens. To create the default local test account, configure `MONGODB_URI` in `Backend/.env` and run `npm run seed` from `Backend` (seeding does not require `JWT_SECRET`):

```text
Email: demo@supportdesk.com
Password: Demo123!
```

The seed script does not reset the password for an account that already exists. The test credentials are for local development only.

## Postman quick start

1. Create a request to `POST {{baseUrl}}/api/auth/login`, with `baseUrl` set to `http://localhost:3000`.
2. Select **Body → raw → JSON** and send:

   ```json
   {
     "email": "demo@supportdesk.com",
     "password": "Demo123!"
   }
   ```

3. Copy the `token` from the response.
4. For ticket endpoints, set **Authorization → Bearer Token** to that token. Alternatively, add the header `Authorization: Bearer <token>`.
5. Login tokens expire after eight hours. Log in again to get a new token.

## Authentication

`POST /api/auth/login` is public. Every `/api/tickets` endpoint requires a valid JWT in the `Authorization` header:

```http
Authorization: Bearer <token>
```

Ticket records are scoped to the authenticated user. A user cannot read, update, or delete another user's tickets.

## cURL examples (Windows Command Prompt)

Run these commands in Command Prompt (`cmd.exe`) while the API is running locally. `curl.exe` is included with current Windows versions. First log in:

```cmd
curl.exe -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"demo@supportdesk.com\",\"password\":\"Demo123!\"}"
```

Copy the `token` value from the response and set it in the current Command Prompt window:

```cmd
set "TOKEN=paste-token-here"
```

Use the token to list tickets or create a ticket:

```cmd
curl.exe http://localhost:3000/api/tickets -H "Authorization: Bearer %TOKEN%"
curl.exe -X POST http://localhost:3000/api/tickets -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"customerName\":\"Alex Customer\",\"customerEmail\":\"alex@example.com\",\"subject\":\"Unable to sign in\",\"description\":\"The password reset link is not working.\",\"priority\":\"High\"}"
```

Copy a ticket's `_id` from the create/list response and set it before getting, changing the status, or deleting that ticket:

```cmd
set "TICKET_ID=paste-ticket-id-here"
curl.exe http://localhost:3000/api/tickets/%TICKET_ID% -H "Authorization: Bearer %TOKEN%"
curl.exe -X PUT http://localhost:3000/api/tickets/%TICKET_ID%/status -H "Authorization: Bearer %TOKEN%" -H "Content-Type: application/json" -d "{\"status\":\"In Progress\"}"
curl.exe -X DELETE http://localhost:3000/api/tickets/%TICKET_ID% -H "Authorization: Bearer %TOKEN%"
```

The login token expires after eight hours. If a command prompt prints an error instead of JSON, check that the API is running and that the method, URL, token, and JSON body match the examples.

## Endpoints

### Log in

```http
POST /api/auth/login
Content-Type: application/json
```

Request:

```json
{
  "email": "demo@supportdesk.com",
  "password": "Demo123!"
}
```

Email is trimmed and matched case-insensitively. Both fields are required.

Success (`200 OK`):

```json
{
  "token": "<jwt>",
  "user": {
    "id": "<user-id>",
    "email": "demo@supportdesk.com"
  }
}
```

Errors:

| Status | Example response | Meaning |
| --- | --- | --- |
| `400 Bad Request` | `{"message":"Email and password are required."}` | Email or password is missing or not a string. |
| `401 Unauthorized` | `{"message":"Invalid email or password."}` | Credentials do not match an account. |

### List tickets

```http
GET /api/tickets
Authorization: Bearer <token>
```

Returns the authenticated user's tickets, newest first. No request body is required.

Success (`200 OK`):

```json
{
  "tickets": [
    {
      "_id": "<ticket-id>",
      "customerName": "Alex Customer",
      "customerEmail": "alex@example.com",
      "subject": "Unable to sign in",
      "description": "The password reset link is not working.",
      "priority": "High",
      "status": "Open",
      "owner": "<user-id>",
      "createdAt": "2026-01-15T10:30:00.000Z",
      "updatedAt": "2026-01-15T10:30:00.000Z",
      "__v": 0
    }
  ]
}
```

If there are no tickets, `tickets` is an empty array.

### Create a ticket

```http
POST /api/tickets
Authorization: Bearer <token>
Content-Type: application/json
```

Request:

```json
{
  "customerName": "Alex Customer",
  "customerEmail": "alex@example.com",
  "subject": "Unable to sign in",
  "description": "The password reset link is not working.",
  "priority": "High"
}
```

Required fields are `customerName`, `customerEmail`, `subject`, and `description`. `priority` is optional and defaults to `Medium`. Allowed priorities are `Low`, `Medium`, and `High`. A new ticket's status defaults to `Open`; ownership is assigned from the authenticated user and must not be supplied by the caller.

Success (`201 Created`):

```json
{
  "message": "Ticket created successfully.",
  "ticket": {
    "_id": "<ticket-id>",
    "customerName": "Alex Customer",
    "customerEmail": "alex@example.com",
    "subject": "Unable to sign in",
    "description": "The password reset link is not working.",
    "priority": "High",
    "status": "Open",
    "owner": "<user-id>",
    "createdAt": "2026-01-15T10:30:00.000Z",
    "updatedAt": "2026-01-15T10:30:00.000Z",
    "__v": 0
  }
}
```

Validation errors return `400 Bad Request` with a `message`, for example:

```json
{
  "message": "Customer name is required."
}
```

Customer name is limited to 100 characters, customer email to 254 characters, subject to 160 characters, and description to 5,000 characters. Email must have a valid address format. Priority must be one of the allowed values.

### Get a ticket

```http
GET /api/tickets/:id
Authorization: Bearer <token>
```

Replace `:id` with the ticket's MongoDB ID. No request body is required.

Success (`200 OK`):

```json
{
  "ticket": {
    "_id": "<ticket-id>",
    "customerName": "Alex Customer",
    "customerEmail": "alex@example.com",
    "subject": "Unable to sign in",
    "description": "The password reset link is not working.",
    "priority": "High",
    "status": "Open",
    "owner": "<user-id>",
    "createdAt": "2026-01-15T10:30:00.000Z",
    "updatedAt": "2026-01-15T10:30:00.000Z",
    "__v": 0
  }
}
```

Errors: `400 Bad Request` with `{"message":"Ticket ID is invalid."}` for a malformed ID; `404 Not Found` with `{"message":"Ticket not found."}` if the ticket does not exist or is not owned by the authenticated user.

### Update ticket status

```http
PUT /api/tickets/:id/status
Authorization: Bearer <token>
Content-Type: application/json
```

Request:

```json
{
  "status": "In Progress"
}
```

Allowed status values are `Open`, `In Progress`, and `Resolved`.

Success (`200 OK`):

```json
{
  "message": "Ticket status updated successfully.",
  "ticket": {
    "_id": "<ticket-id>",
    "customerName": "Alex Customer",
    "customerEmail": "alex@example.com",
    "subject": "Unable to sign in",
    "description": "The password reset link is not working.",
    "priority": "High",
    "status": "In Progress",
    "owner": "<user-id>",
    "createdAt": "2026-01-15T10:30:00.000Z",
    "updatedAt": "2026-01-15T11:00:00.000Z",
    "__v": 0
  }
}
```

Errors: `400 Bad Request` with `{"message":"Ticket ID is invalid."}` for a malformed ID, or `{"message":"Status must be Open, In Progress, or Resolved."}` for an unsupported or missing status; `404 Not Found` with `{"message":"Ticket not found."}` if the ticket does not exist or is not owned by the authenticated user.

### Delete a ticket

```http
DELETE /api/tickets/:id
Authorization: Bearer <token>
```

Replace `:id` with the ticket's MongoDB ID. No request body is required.

Success (`200 OK`):

```json
{
  "message": "Ticket deleted successfully."
}
```

Errors: `400 Bad Request` with `{"message":"Ticket ID is invalid."}` for a malformed ID; `404 Not Found` with `{"message":"Ticket not found."}` if the ticket does not exist or is not owned by the authenticated user.

## Common errors

Ticket endpoints return `401 Unauthorized` if the bearer token is missing, invalid, or expired:

```json
{
  "message": "Authentication is required."
}
```

An invalid or expired token returns:

```json
{
  "message": "Your session is invalid or has expired. Please sign in again."
}
```

Malformed JSON returns `400 Bad Request`:

```json
{
  "message": "Request body must be valid JSON."
}
```

An unrecognized route returns `404 Not Found`:

```json
{
  "message": "Route not found."
}
```

Unexpected server errors return `500 Internal Server Error`:

```json
{
  "message": "An unexpected server error occurred."
}
```
