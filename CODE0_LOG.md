## Activity 1: Express Server Foundation

### 1. Task / Objective
Set up the initial Express backend foundation for the Expense Tracker application, including MongoDB connectivity, Express configuration, and a health-check endpoint.

### 2. Prompt Given to Code0

```text
I'm building an Expense Tracker with the MERN stack. Please read DECISIONS.md
in the project root first, since it defines the architecture.

Task: set up the Express server foundation in server/src/ only. Create:
- config/db.js: a function that connects to MongoDB with mongoose using
  process.env.MONGO_URI, logs "MongoDB connected" on success, and exits the
  process with an error message on failure.
- app.js: creates the Express app, adds express.json() and cors(), adds
  GET /api/health returning { status: "ok" }, and exports the app (does NOT
  call listen).
- server.js: loads dotenv, connects to the DB, then calls app.listen on
  process.env.PORT (default 5000).

Constraints:
- Use CommonJS (require / module.exports).
- Do not create the Expense model, routes, controllers or any other files yet.
- Keep the code simple, with short comments explaining why each part exists.
- After writing the code, explain in a few lines how server.js, app.js and
  db.js work together.
```

### 3. What Code0 Generated

Code0 read `DECISIONS.md` and created the following three files:

- `server/src/config/db.js` – Establishes the MongoDB connection using Mongoose and handles connection errors.
- `server/src/app.js` – Configures Express middleware, enables CORS and JSON parsing, and defines the `/api/health` endpoint.
- `server/src/server.js` – Loads environment variables, connects to MongoDB, and starts the Express server on the configured port.

Code0 also explained how the three files work together.

### 4. What I Independently Verified

- Reviewed the generated code against the project architecture in `DECISIONS.md`.
- Checked JavaScript syntax for all three files.
- Ran `npm run dev` and verified that the backend connected successfully to the local MongoDB database.
- Opened `http://localhost:5000/api/health` and confirmed that it returned the expected JSON response: `{ "status": "ok" }`.
- Verified that `server/.env` is ignored by Git to prevent database configuration from being uploaded to GitHub.
- Confirmed that only the requested backend foundation files were created.

### 5. Issues / Changes

During the initial syntax verification, Code0 executed the commands from the wrong working directory, resulting in file-not-found errors. It corrected the working directory and reran the checks successfully.

No changes to the generated application code were required.

### 6. Outcome

Successfully established the Express backend foundation with a working local MongoDB connection and health-check endpoint. The application is ready for the next development phase: creating the Expense Mongoose model.

### Task 2: Create and List Expense Endpoints with Error Handling

**Prompt given to Code0:**  
Read `DECISIONS.md` and implement the create and list expense endpoints, expense routes, centralized error handling, and 404 handling. Use the existing Expense model without modifying it.

**What Code0 generated:**
- `expenseController.js` – Create and list expense operations.
- `expenseRoutes.js` – POST and GET routes.
- `errorHandler.js` – Centralized handling for validation errors, CastErrors, malformed JSON, and unexpected errors.
- Updated `app.js` to register expense routes, 404 handling, and error middleware.

**Independent verification:**
- Checked Express version (`5.3.0`).
- Reviewed the controller to verify that only the five permitted fields are accepted.
- Checked that error middleware is registered after routes.
- Used Thunder Client to test all seven scenarios:
  1. Valid expense creation.
  2. Negative amount rejection.
  3. Invalid numeric amount rejection.
  4. Invalid category rejection.
  5. Malformed JSON rejection.
  6. Expense listing.
  7. Unknown route handling.

**Outcome:**  
All seven API tests passed. Valid expenses were created successfully, invalid inputs returned appropriate 400 responses, and unknown routes returned 404. The implementation was reviewed and verified independently.

### Task 3: Get One, Update and Delete Expense Endpoints

**Prompt given to Code0:**  
Read `DECISIONS.md` and implement GET by ID, PUT and DELETE endpoints using the existing Expense model and error handler. Do not modify existing handlers or create additional files.

**What Code0 generated:**
- Updated `expenseController.js` with:
  - `getExpenseById` – retrieves an expense by ID.
  - `updateExpense` – partially updates permitted fields.
  - `deleteExpense` – deletes an expense by ID.
- Updated `expenseRoutes.js` with GET, PUT and DELETE routes.
- Updated `DECISIONS.md` to document partial PUT behavior and the DELETE response format.

**Independent verification:**
- Reviewed the generated controller and route implementations.
- Verified that only the five permitted fields can be updated.
- Confirmed that `findByIdAndUpdate` uses `{ new: true, runValidators: true }`.
- Verified invalid ObjectIds return 400 and nonexistent expenses return 404.
- Tested all eight required scenarios using Thunder Client, including an additional repeated DELETE test.
- Checked the updated document in MongoDB Compass.

**Outcome:**  
All eight test cases and the repeated DELETE test passed. Partial updates preserved unchanged fields, invalid amounts and future dates were rejected, extra fields were ignored, and deleted expenses could no longer be retrieved.

### Task: Implement filtering, search and pagination for expenses

**Prompt given to Code0:**
Upgrade the existing `getExpenses` controller to support category filtering, date-range filtering, case-insensitive title search, and pagination. Validate query parameters, escape regex input, use the same filter for fetching and counting, sort by date and creation time, and return pagination metadata.

**What Code0 generated:**
- Updated `getExpenses` in `expenseController.js`.
- Added category and date-range filtering.
- Added case-insensitive title search with regex escaping.
- Added pagination with default values and a maximum limit of 100.
- Added validation for invalid query parameters.
- Used `Promise.all()` for the expense query and `countDocuments()`.

**What I independently verified:**
- Default pagination and custom page limits.
- Empty results for pages beyond the last page.
- Category filtering.
- Inclusive date-range filtering.
- Combined category and date filters.
- Case-insensitive search.
- Regex special-character handling.
- Invalid category, dates, pagination values, reversed date ranges, and object-style query parameters.
- Maximum pagination limit of 100.

**Outcome:** All 12 test cases passed successfully. Filtering, search, pagination, and query validation work as expected.

{
  "success": true,
  "data": {
    "total": {
      "count": 11,
      "amount": 33180
    },
    "thisMonth": {
      "month": "2026-12",
      "count": 8,
      "amount": 20080
    },
    "byCategory": [
      {
        "count": 2,
        "category": "Rent",
        "total": 24000
      },
      {
        "count": 3,
        "category": "Food",
        "total": 3250
      },
      {
        "count": 1,
        "category": "Shopping",
        "total": 2500
      },
      {
        "count": 1,
        "category": "Bills",
        "total": 1800
      },
      {
        "count": 1,
        "category": "Other",
        "total": 600
      },
      {
        "count": 2,
        "category": "Transport",
        "total": 580
      },
      {
        "count": 1,
        "category": "Health",
        "total": 450
      }
    ],
    "byMonth": [
      {
        "count": 3,
        "year": 2026,
        "month": 11,
        "total": 13100
      },
      {
        "count": 8,
        "year": 2026,
        "month": 12,
        "total": 20080
      }
    ]
  }
}




