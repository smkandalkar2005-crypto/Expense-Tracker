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
| Database | MongoDB Community Server (local) |
| ODM | Mongoose |
| API requests | Axios |
| Backend testing | Jest, Supertest, mongodb-memory-server |
| Frontend checks | ESLint, Vite production build |
| AI coding assistant used during implementation | Code0 |

## Application Architecture

The application has two separate packages:

- `client/` contains the React interface and communicates with the backend through Axios.
- `server/` contains the Express REST API, request validation, controllers, and Mongoose model.
- MongoDB stores expense records in the `expense_tracker` database.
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
│   ├── dashboard.png
│   ├── expense-list.png
│   ├── add-expense.png
│   ├── validation-error.png
│   ├── filters.png
│   ├── test1 (1).png
│   └── test1 (2).png
├── CODE0_LOG.md
├── DECISIONS.md
└── README.md
```

## Prerequisites

- Node.js 24 or a compatible version supported by the installed Vite release.
- npm (included with Node.js).
- MongoDB Community Server running locally.

Check your installations:

```bash
node --version
npm --version
mongod --version
```

> The application uses a local MongoDB server by default. MongoDB Compass is optional; it can be used to inspect the database, but it is not required to run the application.

## Setup and Run

### 1. Clone the repository

```bash
git clone https://github.com/smkandalkar2005-crypto/Expense-Tracker.git
cd Expense-Tracker
```

### 2. Start MongoDB

Install MongoDB Community Server if it is not already installed. Start the MongoDB service before starting the backend.

On Windows, if MongoDB was installed as a Windows service, open PowerShell as Administrator and run:

```powershell
Start-Service MongoDB
```

If the service is not registered, start the MongoDB server using the `mongod` command and the data directory configured during installation.

The application uses this local connection URI:

```text
mongodb://127.0.0.1:27017/expense_tracker
```

Mongoose connects to the local MongoDB server and uses `expense_tracker` as the database name. The database and collections are created by MongoDB when the application first writes data.

### 3. Configure and start the backend

Open a terminal in the project root:

```bash
cd server
npm install
```

Create a `.env` file from `.env.example`.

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

The API will be available at `http://localhost:5000/api`.

Check the health endpoint at `http://localhost:5000/api/health`.

### 4. Configure and start the frontend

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

## Using MongoDB Atlas (Optional)

The default configuration uses MongoDB Community Server on the local machine. If you prefer a cloud-hosted database, you can use MongoDB Atlas instead:

1. Create an Atlas cluster and a database user.
2. Add the IP address of the machine running the backend to the Atlas Network Access list.
3. Copy the Node.js driver connection string from the Atlas **Connect → Drivers** screen.
4. Replace the local `MONGO_URI` value in `server/.env` with the Atlas URI. Include the database name `expense_tracker` in the URI path.
5. URL-encode special characters in the database user's password when required.

Example format (replace the placeholders with your own values):

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/expense_tracker?retryWrites=true&w=majority
```

Do not commit the Atlas connection string, database username, or password. Atlas requires an internet connection and correct network access configuration. The Atlas option is documented as an alternative; the default project configuration and local development workflow use MongoDB Community Server.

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

The screenshots are stored directly in the `docs/` directory.

| Screenshot | What it shows |
|---|---|
| `docs/dashboard.png` | Dashboard summary cards, category breakdown, and monthly spending |
| `docs/expense-list.png` | Expense records |
| `docs/add-expense.png` | Add expense form |
| `docs/validation-error.png` | Form validation feedback |
| `docs/filters.png` | Category/date filters and title search |
| `docs/test1 (1).png` | Automated API test output |
| `docs/test1 (2).png` | Automated API test output |

## Testing and Quality Checks

### Backend automated tests

From the `server/` directory:

```bash
npm test
```

The backend test suite contains 36 API tests and uses `mongodb-memory-server` to start an isolated, temporary MongoDB instance for testing. A separate local MongoDB Community Server installation is therefore not required to run the automated backend test suite.

The recorded completed run passed all 36 tests.

### Frontend lint and production build

From the `client/` directory:

```bash
npm run lint
npm run build
```

Both commands passed during the recorded frontend verification.

### Manual testing

Manual testing covered the main create/edit/delete workflow, input boundaries, validation, filtering, rapid filter changes, responsive layout, and dashboard updates. The test screenshots are included in `docs/`.

## Known Limitations

- The application does not currently include user authentication or separate user accounts.
- Expense data is not separated by user.
- Recurring expenses are not supported.
- Receipt or document uploads are not supported.
- Multi-currency support is not included; amounts are displayed in INR.
- The application requires a reachable MongoDB database when running normally. The default configuration expects MongoDB Community Server on the local machine; MongoDB Atlas can be configured as an alternative.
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
