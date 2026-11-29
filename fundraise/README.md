# FundRaise — MERN Crowdfunding Platform (Capstone Project 26)

FundRaise is a student capstone application where creators submit fundraising campaigns, admins approve them, and supporters make simulated pledges. Socket.IO broadcasts updated fundraising progress to viewers. **This project does not process real payments.**

## Tech stack
- Frontend: React, React Router, Context API, Fetch API, Socket.IO Client, Vite
- Backend: Node.js, Express, MongoDB, Mongoose, bcrypt, JWT, Socket.IO

## Features
- Creator, supporter and admin roles
- Registration/login with bcrypt password hashing, short-lived JWT access token and HTTP-only refresh-token cookie
- Protected routes and role-based authorization middleware
- Campaign create/edit/delete (creator-owned; submitted campaigns require admin approval)
- Mock pledge validation (positive amount, approved campaign, deadline, no self-pledging)
- Real-time campaign progress updates using authenticated Socket.IO connections
- Supporter pledge history and admin funding dashboard
- Mongoose validation, User/Campaign/Pledge relationships, indexes, aggregation pipelines and centralized error handler

## Requirements
- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm

## Run locally (Windows / VS Code)
Open two terminals.

### 1. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and edit the values. Keep `.env` private and never commit it.
```bash
npm run dev
```
Backend: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

### 2. Frontend
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env` (default values work for local development).
```bash
npm run dev
```
Open the Vite URL, normally `http://localhost:5173`.

## Create an admin account
1. Register a normal account through the website.
2. Open MongoDB Compass or `mongosh` and connect to the database named `fundraise`.
3. Run this command, replacing the email with the account you registered:
```javascript
use fundraise
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```
4. Log out and log in again. Admin dashboard access is now enabled. Never expose public admin registration.

## Environment variables
| Variable | Description |
|---|---|
| `PORT` | Backend port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `CLIENT_URL` | Frontend origin for CORS and Socket.IO |
| `JWT_ACCESS_SECRET` | Secret for access tokens; use a long random value |
| `JWT_REFRESH_SECRET` | Separate long random refresh-token secret |
| `ACCESS_TOKEN_EXPIRES` | Access token expiry (default 15m) |
| `REFRESH_TOKEN_EXPIRES` | Refresh token expiry (default 7d) |
| `VITE_API_URL` | Frontend API base URL |
| `VITE_SOCKET_URL` | Frontend Socket.IO server URL |

## API documentation
All backend endpoints are prefixed by `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register creator or supporter |
| POST | `/auth/login` | Public | Login; returns access token and refresh cookie |
| POST | `/auth/refresh` | Refresh cookie | Issue a new access token |
| POST | `/auth/logout` | Logged-in | Revoke refresh-token version and clear cookie |
| GET | `/auth/me` | Logged-in | Current user |
| GET | `/campaigns` | Public | Approved campaign list; optional `search`, `category`, `page`, `limit` |
| GET | `/campaigns/:id` | Public | Approved campaign detail and funding totals |
| GET | `/campaigns/mine` | Creator | Creator's campaigns |
| POST | `/campaigns` | Creator | Submit a campaign for approval |
| PUT | `/campaigns/:id` | Owner creator | Edit pending/rejected campaign |
| DELETE | `/campaigns/:id` | Owner creator | Delete campaign with no pledges |
| GET | `/campaigns/admin/pending` | Admin | Pending campaign queue |
| PATCH | `/campaigns/:id/review` | Admin | Approve/reject; JSON `{ "decision":"approved" }` or `{ "decision":"rejected", "reason":"..." }` |
| GET | `/campaigns/admin/stats` | Admin | Overall and category-wise funding aggregation |
| POST | `/pledges/:campaignId` | Supporter | Create mock pledge; JSON `{ "amount":500 }` |
| GET | `/pledges/mine` | Supporter | Current supporter's pledge history |

For protected endpoints send `Authorization: Bearer <accessToken>`. The refresh token is an HTTP-only cookie; Postman must retain cookies when testing refresh/logout. Pledges are simulated and have no payment gateway.

## Socket.IO events
- Client authenticates the Socket.IO handshake with `{ auth: { token: accessToken } }`.
- Client emits `campaign:join` with a campaign ID and optionally `campaign:leave`.
- Server broadcasts `campaign:progress` to room `campaign:<id>` after a successful pledge. Payload includes `campaignId`, `raised`, `supporters`, `goal`, and `percentage`.

## Database design
- `User` 1—many `Campaign` (creator reference)
- `User` 1—many `Pledge` (supporter reference)
- `Campaign` 1—many `Pledge` (campaign reference)
- Indexes: unique user email; campaign creator/status/category/deadline; pledge campaign/supporter/reference.
- Aggregation: campaign raised amount/supporter count; admin overall and category-wise funding reports.

See `docs/ER_DIAGRAM.md`.

## Postman
Import `postman/FundRaise.postman_collection.json`. Set collection variables `baseUrl` (default `http://localhost:5000/api`), `accessToken`, `campaignId`. After login, copy the returned `accessToken` into the variable. Register creator/supporter accounts separately. Promote one account to admin using the database command above.

## Submission checklist
- [ ] Run backend and frontend locally
- [ ] Test registration, login, creator campaign submission, admin approval, supporter pledge, and live progress
- [ ] Import and run Postman collection; save evidence/screenshots
- [ ] Add your own screenshots and student details to the report
- [ ] Deploy frontend/backend and set production environment variables, or record a demo
- [ ] Keep `.env` out of GitHub; commit only `.env.example`

## Important academic note
This is a working educational starter implementation. Test it on your machine, add your own screenshots and explanation, and verify every API in Postman before submission. It is not a production payment platform.
