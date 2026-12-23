# Expense Tracker

A full-stack MERN application for recording, managing, filtering, and reviewing personal expenses. It provides expense CRUD operations, category and date filters, title search, pagination, and a dashboard with spending summaries.

## Features

- Add, view, edit, and delete expenses.
- Assign expenses to Food, Transport, Rent, Bills, Shopping, Health, or Other.
- Filter by category and date range.
- Search expenses by title.
- Browse expense records with pagination.
- View current-month and all-time spending totals.
- View category-wise spending and monthly spending summaries.
- Switch between light and dark themes; the selected theme is saved in the browser.
- Validate expense inputs on the client and server.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API requests | Axios |
| Backend testing | Jest, Supertest, mongodb-memory-server |
| Frontend checks | ESLint, Vite production build |
| AI coding assistant used during implementation | Code0 |

## Application Architecture

The application has two separate packages:

- `client/` contains the React interface and communicates with the backend through Axios.
- `server/` contains the Express REST API, request validation, controllers, and Mongoose model.
- MongoDB stores expense records.
- The frontend sends HTTP requests to the backend under `/api`; the backend reads and writes data through Mongoose.

```text
Browser
  |
  v
React + Vite (client/)
  |
  | HTTP / JSON (Axios)
  v
Express REST API (server/)
  |
  v
Mongoose
  |
  v
MongoDB
```

## Project Structure

```text
Expense-Tracker/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   └── pages/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── tests/
│   ├── .env.example
│   └── package.json
├── docs/
│   └── screenshots/
├── CODE0_LOG.md
├── DECISIONS.md
└── README.md
```

## Prerequisites

- Node.js (use Node.js 24 or a compatible version supported by the installed Vite release).
- npm (included with Node.js).
- MongoDB Community Server running locally, or a MongoDB connection URI.

Check your installations:

```bash
node --version
npm --version
```

## Setup and Run

### 1. Clone the repository

```bash
git clone https://github.com/smkandalkar2005-crypto/expense-tracker.git
cd expense-tracker
```

### 2. Start MongoDB

Make sure your MongoDB server is running and that the connection URI is reachable.

The default local database URI used in this project is:

```text
mongodb://127.0.0.1:27017/expense_tracker
```

### 3. Configure the backend

Open a terminal in the project root:

```bash
cd server
npm install
```

Create a `.env` file by copying `.env.example`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

Set the backend environment variables in `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
```

Start the backend:

```bash
npm run dev
```

If the project does not define a `dev` script, use the start script shown in `server/package.json` (for example, `npm start`).

The API will be available at `http://localhost:5000/api`.

Check the health endpoint at `http://localhost:5000/api/health`.

### 4. Configure the frontend

Open a second terminal in the project root:

```bash
cd client
npm install
```

Create the frontend `.env` file from `.env.example`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

Set the frontend API URL in `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

Keep MongoDB and both development servers running while using the application.

## API Endpoints

The API base path is `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API availability |
| POST | `/expenses` | Create an expense |
| GET | `/expenses` | List expenses |
| GET | `/expenses/:id` | Retrieve one expense |
| PUT | `/expenses/:id` | Update an expense |
| DELETE | `/expenses/:id` | Delete an expense |
| GET | `/expenses/summary` | Retrieve dashboard summaries |

### Expense list query parameters

The `GET /expenses` endpoint supports:

| Parameter | Description |
|---|---|
| `category` | Filter by category |
| `from` | Include expenses on or after this date |
| `to` | Include expenses up to and including this date |
| `search` | Search by expense title |
| `page` | Page number |
| `limit` | Number of records per page |

`PUT /expenses/:id` applies the fields supplied in the request; fields omitted from the request remain unchanged.

## Expense Validation

| Field | Rules |
|---|---|
| Title | Required; 2–100 characters; trimmed |
| Amount | Required; greater than 0; maximum 10,000,000 |
| Category | Required; one of the seven supported categories |
| Date | Required; defaults to today; future dates are rejected |
| Notes | Optional; maximum 300 characters |

The API returns `400` for invalid input or invalid IDs, `404` when a requested expense does not exist, and a consistent JSON error response for failures.

## Screenshots

The screenshots are stored in `docs/screenshots/`.

| Screenshot | What it shows |
|---|---|
| `dashboard.png` | Dashboard summary cards, category breakdown, and monthly spending |
| `expense-list.png` | Expense records |
| `add-expense.png` | Add expense form |
| `validation-error.png` | Form validation feedback |
| `filters.png` | Category/date filters and title search |
| `tests-passing-1.png` | Automated API test output (part 1) |
| `tests-passing-2.png` | Automated API test output (part 2) |

> If your screenshot folder or filenames differ, update the paths and names in this table to match the committed files.

## Testing and Quality Checks

### Backend automated tests

From the `server/` directory:

```bash
npm test
```

The project test suite contains 36 API tests and uses an in-memory MongoDB instance for test isolation. The recorded completed run passed all 36 tests.

### Frontend lint and production build

From the `client/` directory:

```bash
npm run lint
npm run build
```

Both commands passed during the recorded frontend verification.

### Manual testing

Manual testing covered the main create/edit/delete workflow, input boundaries, validation, filtering, rapid filter changes, responsive layout, and dashboard updates. The test notes and screenshots are included in the repository.

## Known Limitations

- The application does not currently include user authentication or separate user accounts.
- Expense data is not separated by user.
- Recurring expenses are not supported.
- Receipt or document uploads are not supported.
- Multi-currency support is not included; amounts are displayed in INR.
- The application expects a reachable MongoDB database.
- Entering an amount in scientific notation (for example, `2e3`) is accepted by the current numeric input handling and is interpreted as its numeric value.

## AI Development Experience

Code0 was used as a coding assistant during implementation. I provided task-specific prompts, reviewed the generated changes, ran the suggested checks, and made or requested corrections when behavior did not match the requirements. The following examples summarize selected activities; the detailed activity history and verification notes are in [`CODE0_LOG.md`](./CODE0_LOG.md).

1. **Express and MongoDB server foundation:** Code0 generated the Express app, database connection module, server entry point, and health endpoint. I reviewed the separation between app configuration, database connection, and server startup.
2. **Expense CRUD and API behavior:** Code0 helped implement the expense routes and controllers for create, list, retrieve, update, and delete operations, along with centralized error handling. I checked the endpoint behavior and response formats.
3. **Filtering, search, and pagination:** Code0 implemented category/date filtering, title search, and pagination. During manual checks, an initial loading-state issue appeared when the page mounted without a search term. I used a corrective prompt to move the loading update into the valid fetch path, then checked the filter behavior.
4. **Automated API tests and a correction:** Code0 generated the Jest/Supertest API test suite. The first full run had one failing test: an unsupported query parameter was accepted instead of returning `400`. I inspected the controller and added an allowlist for supported query parameters. After the correction, the full suite passed **36/36 tests**. I also applied a MongoDB in-memory test connection compatibility option during test setup.

AI-generated code was not treated as automatically correct. I reviewed the implementation, investigated failures, made manual corrections where needed, and ran manual and automated checks. The separate frontend visual redesign was not part of the Code0 activity log.

## Environment Variables and Security

Create local `.env` files from the committed `.env.example` files. Do not commit `.env` files, credentials, or machine-specific configuration.

| File | Variable | Example |
|---|---|---|
| `server/.env` | `PORT` | `5000` |
| `server/.env` | `MONGO_URI` | `mongodb://127.0.0.1:27017/expense_tracker` |
| `client/.env` | `VITE_API_URL` | `http://localhost:5000/api` |

## License

No license has been specified for this project.
