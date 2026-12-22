# Exercise 01: User Management (CRUD)

REST API to create, read, update and delete users, built with Node.js, Express and Mongoose (MongoDB).

## Setup
1. `npm install`
2. Create a `.env` file in this folder:
   ```
   PORT=5000
   MONGO_URI=<your MongoDB connection string, ending with /mern_fsd_user_management>
   ```
3. `npm start` (server on http://localhost:5000)
4. Check: `GET http://localhost:5000/health`

## Endpoints
| Method | Route | Success | Description |
|---|---|---|---|
| GET | `/health` | 200 | Server status |
| POST | `/api/users` | 201 | Create a user (password is hashed) |
| GET | `/api/users` | 200 | All users, with `count` |
| GET | `/api/users/:id` | 200 | One user |
| PATCH | `/api/users/:id` | 200 | Update only the fields sent |
| DELETE | `/api/users/:id` | 200 | Delete a user |

Errors use `{ "success": false, "message": "...", "errors": [...] }` with status 400, 404, 409 or 500.

## User fields
| Field | Rules |
|---|---|
| name | Required, trimmed |
| email | Required, valid format, unique, stored lowercase |
| password | Required, 8+ characters with an uppercase letter, a lowercase letter and a special character. Stored as a bcrypt hash and never returned |
| age | Required, 18 or above |
| role | `USER` or `ADMIN`, default `USER` |

## Folder structure
```
config/       database connection
controller/   reads the request, sends the response
middleware/   error handling and 404
model/        Mongoose schema and validation
routes/       URL to controller mapping
service/      database logic
index.js      server entry point
```
