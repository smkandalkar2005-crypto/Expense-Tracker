# Expense Tracker – Technical Decisions

## 1. Project Overview

Expense Tracker is a full-stack web application built using the MERN stack. It allows users to record, manage and analyze their daily expenses through a simple and user-friendly interface.

The application focuses on expense management through CRUD operations, category-based filtering, date-range filtering, search and spending summaries.

## 2. Features

### In Scope

- Add, edit, delete and view expenses.
- Categorize expenses.
- Filter expenses by category and date range.
- Search expenses by title.
- Paginate expense records.
- Dashboard displaying total spending for the current month.
- Category-wise spending breakdown.
- Monthly spending summary.

### Expense Categories

- Food
- Transport
- Rent
- Bills
- Shopping
- Health
- Other

### Out of Scope / Known Limitations

The following features and limitations apply to the initial version:

**Out of Scope:**
- User authentication and login.
- Multiple user accounts.
- Recurring expenses.
- Receipt uploads.
- Multi-currency support.

**Technical Limitations:**

1. **Timezone Handling:** Expense dates are stored as MongoDB Date values. The current-month summary uses UTC month boundaries, which may differ from the user's local calendar month in some timezones.

2. **Partial PUT Updates:** The PUT endpoint supports partial updates. Only the fields included in the request are modified; omitted fields remain unchanged.

3. **No Authentication:** The API does not implement authentication or authorization. Anyone who can access the backend API can view, create, update or delete expenses.

4. **Summary Date Range:** The summary endpoint provides all-time totals, current-month totals, category-wise totals and monthly totals. It does not currently support custom date-range summaries.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Communication | Axios |
| AI Development Tool | Code0 |

## 4. Database Design

### Mongoose Model: Expense

| Field | Type | Validation / Rules |
|---|---|---|
| title | String | Required, trimmed, 2–100 characters |
| amount | Number | Required, greater than 0, maximum 10,000,000 |
| category | String | Required, predefined enum values |
| date | Date | Required, defaults to today, cannot be in the future |
| notes | String | Optional, maximum 300 characters |
| createdAt | Date | Automatically generated |
| updatedAt | Date | Automatically generated |

Mongoose timestamps will be enabled using `{ timestamps: true }`.

### Database Index

An index will be created on `{ date: -1 }` to improve the performance of date-based sorting and filtering.

## 5. API Design

**Base URL:** `http://localhost:5000/api`

### 5.1 API Endpoint Reference

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/expenses` | Create a new expense |
| GET | `/expenses` | Retrieve expenses with filtering, searching and pagination |
| GET | `/expenses/:id` | Retrieve a single expense |
| PUT | `/expenses/:id` | Update an existing expense |
| DELETE | `/expenses/:id` | Delete an expense |
| GET | `/expenses/summary` | Retrieve total, category-wise and monthly spending summaries |
| GET | `/health` | Check backend server health |

### 5.2 Create Expense

**Endpoint:** `POST /api/expenses`

**Example Request:**
```json
{
  "title": "Lunch",
  "amount": 150,
  "category": "Food",
  "date": "2026-12-22",
  "notes": "Lunch with friends"
}
```

**Example Response – HTTP 201:**
```json
{
  "success": true,
  "data": {
    "_id": "<expense_id>",
    "title": "Lunch",
    "amount": 150,
    "category": "Food",
    "date": "2026-12-22T00:00:00.000Z",
    "notes": "Lunch with friends",
    "createdAt": "<timestamp>",
    "updatedAt": "<timestamp>",
    "__v": 0
  }
}
```

### 5.3 Get Expenses

**Endpoint:** `GET /api/expenses`

Supports filtering, searching and pagination.

**Query Parameters:**

| Parameter | Description |
|---|---|
| `category` | Filter by expense category |
| `from` | Start date (inclusive) |
| `to` | End date (inclusive) |
| `search` | Case-insensitive title search |
| `page` | Page number (default: 1) |
| `limit` | Records per page (default: 10, maximum: 100) |

**Example Request:**

`GET /api/expenses?category=Food&from=2026-12-01&to=2026-12-31&search=lunch&page=1&limit=10`

**Example Response – HTTP 200:**
```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "data": [
    {
      "_id": "<expense_id>",
      "title": "Lunch",
      "amount": 150,
      "category": "Food",
      "date": "2026-12-22T00:00:00.000Z",
      "notes": "Lunch with friends",
      "createdAt": "<timestamp>",
      "updatedAt": "<timestamp>",
      "__v": 0
    }
  ]
}
```

### 5.4 Get Expense by ID

**Endpoint:** `GET /api/expenses/:id`

**Example Request:**

`GET /api/expenses/<expense_id>`

**Example Response – HTTP 200:**
```json
{
  "success": true,
  "data": {
    "_id": "<expense_id>",
    "title": "Lunch",
    "amount": 150,
    "category": "Food",
    "date": "2026-12-22T00:00:00.000Z",
    "notes": "Lunch with friends",
    "createdAt": "<timestamp>",
    "updatedAt": "<timestamp>",
    "__v": 0
  }
}
```

### 5.5 Update Expense

**Endpoint:** `PUT /api/expenses/:id`

PUT performs a partial update. Only the fields provided in the request are updated; omitted fields remain unchanged.

**Example Request:**
```json
{
  "title": "Dinner",
  "amount": 250
}
```

**Example Response – HTTP 200:**
```json
{
  "success": true,
  "data": {
    "_id": "<expense_id>",
    "title": "Dinner",
    "amount": 250,
    "category": "Food",
    "date": "2026-12-22T00:00:00.000Z",
    "notes": "Lunch with friends",
    "createdAt": "<timestamp>",
    "updatedAt": "<updated_timestamp>",
    "__v": 0
  }
}
```

### 5.6 Delete Expense

**Endpoint:** `DELETE /api/expenses/:id`

**Example Request:**

`DELETE /api/expenses/<expense_id>`

**Example Response – HTTP 200:**
```json
{
  "success": true,
  "message": "Expense deleted"
}
```

### 5.7 Get Expense Summary

**Endpoint:** `GET /api/expenses/summary`

Returns all-time spending, current-month spending, category-wise totals and monthly totals.

**Example Request:**

`GET /api/expenses/summary`

**Example Response – HTTP 200:**
```json
{
  "success": true,
  "data": {
    "total": {
      "amount": 33180,
      "count": 11
    },
    "thisMonth": {
      "month": "2026-12",
      "amount": 20080,
      "count": 8
    },
    "byCategory": [
      { "category": "Rent", "total": 24000, "count": 2 },
      { "category": "Food", "total": 3250, "count": 3 },
      { "category": "Shopping", "total": 2500, "count": 1 },
      { "category": "Bills", "total": 1800, "count": 1 },
      { "category": "Other", "total": 600, "count": 1 },
      { "category": "Transport", "total": 580, "count": 2 },
      { "category": "Health", "total": 450, "count": 1 }
    ],
    "byMonth": [
      { "year": 2026, "month": 11, "total": 13100, "count": 3 },
      { "year": 2026, "month": 12, "total": 20080, "count": 8 }
    ]
  }
}
```

The summary values above represent the verified seed dataset and are illustrative; actual results depend on the database contents.

### 5.8 Health Check

**Endpoint:** `GET /api/health`

**Example Request:**

`GET /api/health`

**Example Response – HTTP 200:**
```json
{
  "status": "ok"
}
```

### 5.9 API Error Responses

All API errors follow a consistent response format.

**Example – HTTP 400:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Amount must be greater than 0"
  ]
}
```

**Expected HTTP Status Codes:**

| Status Code | Description |
|---|---|
| 200 | Successful retrieval, update or deletion |
| 201 | Expense successfully created |
| 400 | Validation errors, invalid ObjectIds or malformed JSON |
| 404 | Requested resource or route not found |
| 500 | Internal server error |

### 5.10 Route Registration

The `/expenses/summary` route must be registered before `/expenses/:id` to prevent Express from interpreting `summary` as an ID parameter.

## 6. Error Handling

All API errors will follow a consistent response format.

Example:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": []
}
```

Expected HTTP status codes:

- 400 – Validation errors and invalid MongoDB ObjectIds.
- 404 – Requested resource not found.
- 500 – Internal server errors.

A centralized error-handling middleware will manage API errors consistently.

## 7. Application Architecture

The application follows a client-server architecture.

```text
React Frontend
      |
      | Axios HTTP Requests
      |
Express REST API
      |
      | Mongoose
      |
MongoDB Database
```

The frontend handles user interactions and displays expense information.

The Express backend processes requests, validates input and communicates with MongoDB using Mongoose.

## 8. Project Structure

```text
expense-tracker/
├── README.md
├── DECISIONS.md
├── CODE0_LOG.md
│
├── server/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js
│       ├── app.js
│       ├── config/
│       │   └── db.js
│       ├── models/
│       │   └── Expense.js
│       ├── controllers/
│       │   └── expenseController.js
│       ├── routes/
│       │   └── expenseRoutes.js
│       ├── middleware/
│       │   ├── errorHandler.js
│       │   └── validate.js
│       └── tests/
│           └── expense.test.js
│
└── client/
    └── src/
        ├── api/
        │   └── expenses.js
        ├── components/
        │   ├── ExpenseForm.jsx
        │   ├── ExpenseList.jsx
        │   ├── Filters.jsx
        │   ├── SummaryCards.jsx
        │   └── CategoryChart.jsx
        ├── pages/
        │   ├── Dashboard.jsx
        │   └── Expenses.jsx
        └── App.jsx
```

## 9. Development Approach

The application will be developed incrementally.

1. Set up the Express server and MongoDB connection.
2. Implement the Expense model and validation.
3. Develop and test CRUD APIs.
4. Implement filtering, searching and pagination.
5. Develop the expense summary aggregation.
6. Build the React frontend.
7. Integrate the frontend with backend APIs.
8. Test application workflows and fix bugs.
9. Complete project documentation and GitHub submission.

Code0 will be used as an AI development assistant during selected development activities. Generated code will be reviewed, tested and independently verified.

## 10. Technical Decisions

- Separate `app.js` from `server.js` to make the Express application independently testable using Supertest.
- Keep routes, controllers, models and middleware in separate files.
- Use Mongoose for database operations and schema validation.
- Use centralized error-handling middleware.
- Keep Axios API calls in a separate frontend API module.
- Use environment variables for database configuration.
- Register specific routes before dynamic parameter routes.
- Maintain a modular and maintainable project structure.
