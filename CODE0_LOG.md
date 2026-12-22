# Code0 Development Log – Expense Tracker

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
- Opened `http://localhost:5000/api/health` and confirmed that it returned `{ "status": "ok" }`.
- Verified that `server/.env` is ignored by Git.
- Confirmed that only the requested backend foundation files were created.

### 5. Issues / Changes

During the initial syntax verification, Code0 executed the commands from the wrong working directory, resulting in file-not-found errors. It corrected the working directory and reran the checks successfully.

No changes to the generated application code were required.

### 6. Outcome

Successfully established the Express backend foundation with a working local MongoDB connection and health-check endpoint.

---

## Activity 2: Expense Model Creation and Validation Review

### 1. Task / Objective

Create the Mongoose Expense model with appropriate fields, schema validation, automatic timestamps and a database index.

### 2. What I Implemented

Created `server/src/models/Expense.js` with the following fields:

- `title`: Required, trimmed, 2–100 characters.
- `amount`: Required, greater than zero, maximum 10,000,000.
- `category`: Required, restricted to seven predefined categories.
- `date`: Required, defaults to the current date and cannot be in the future.
- `notes`: Optional, maximum 300 characters.
- `createdAt` and `updatedAt`: Automatically generated using Mongoose timestamps.

Added a descending index on the `date` field.

### 3. Code0 Review

Asked Code0 to review the model implementation for validation correctness and potential issues.

Code0 identified:
- The difference between minimum amount validation and a custom greater-than-zero validator.
- The need to enable `runValidators: true` when updating documents using `findByIdAndUpdate`.

The amount validation was implemented using a custom validator checking `value > 0`. The date validation was retained to allow expenses dated today while rejecting future calendar dates.

### 4. What I Independently Verified

Created and executed `server/src/scripts/testModel.js` using Mongoose validation.

Tested nine cases:

1. Valid expense.
2. Title shorter than two characters.
3. Zero amount.
4. Negative amount.
5. Amount exceeding the maximum.
6. Invalid category.
7. Future date.
8. Today's date.
9. Notes exceeding 300 characters.

All nine cases produced the expected results.

### 5. Outcome

The Expense model was implemented, reviewed and independently tested. All nine validation scenarios passed.

---

## Activity 3: Create and List Expense Endpoints with Error Handling

### 1. Task / Objective

Implement expense creation and listing endpoints with centralized error handling.

### 2. Prompt Given to Code0

Read `DECISIONS.md` and implement the create and list expense endpoints, expense routes, centralized error handling, and 404 handling. Use the existing Expense model without modifying it.

### 3. What Code0 Generated

- `expenseController.js` – Create and list expense operations.
- `expenseRoutes.js` – POST and GET routes.
- `errorHandler.js` – Centralized handling for validation errors, CastErrors, malformed JSON, and unexpected errors.
- Updated `app.js` to register expense routes, 404 handling, and error middleware.

### 4. Independent Verification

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

### 5. Outcome

All seven API tests passed. Valid expenses were created successfully, invalid inputs returned appropriate 400 responses, and unknown routes returned 404.

---

## Activity 4: Get One, Update and Delete Expense Endpoints

### 1. Task / Objective

Implement retrieving a single expense, updating an existing expense and deleting an expense.

### 2. Prompt Given to Code0

Read `DECISIONS.md` and implement GET by ID, PUT and DELETE endpoints using the existing Expense model and error handler. Do not modify existing handlers or create additional files.

### 3. What Code0 Generated

Updated `expenseController.js` with:

- `getExpenseById` – Retrieves an expense by ID.
- `updateExpense` – Partially updates permitted fields.
- `deleteExpense` – Deletes an expense by ID.

Updated `expenseRoutes.js` with GET, PUT and DELETE routes.

### 4. Independent Verification

- Reviewed the generated controller and route implementations.
- Verified that only the five permitted fields can be updated.
- Confirmed that `findByIdAndUpdate` uses `{ new: true, runValidators: true }`.
- Verified invalid ObjectIds return 400 and nonexistent expenses return 404.
- Tested all eight required scenarios using Thunder Client, including an additional repeated DELETE test.
- Checked the updated document in MongoDB Compass.

### 5. Outcome

All eight test cases and the repeated DELETE test passed. Partial updates preserved unchanged fields, invalid amounts and future dates were rejected, extra fields were ignored, and deleted expenses could no longer be retrieved.

---

## Activity 5: Filtering, Search and Pagination

### 1. Task / Objective

Extend the existing expense listing endpoint to support category filtering, date-range filtering, title search and pagination.

### 2. Prompt Given to Code0

Upgrade the existing `getExpenses` controller to support category filtering, date-range filtering, case-insensitive title search, and pagination. Validate query parameters, escape regex input, use the same filter for fetching and counting, sort by date and creation time, and return pagination metadata.

### 3. What Code0 Generated

- Updated `getExpenses` in `expenseController.js`.
- Added category and date-range filtering.
- Added case-insensitive title search with regex escaping.
- Added pagination with default values and a maximum limit of 100.
- Added validation for invalid query parameters.
- Used `Promise.all()` for the expense query and `countDocuments()`.

### 4. What I Independently Verified

- Default pagination and custom page limits.
- Empty results for pages beyond the last page.
- Category filtering.
- Inclusive date-range filtering.
- Combined category and date filters.
- Case-insensitive search.
- Regex special-character handling.
- Invalid category, dates, pagination values, reversed date ranges, and object-style query parameters.
- Maximum pagination limit of 100.

### 5. Outcome

All 12 test cases passed successfully. Filtering, search, pagination, and query validation work as expected.

---

## Activity 6: Expense Summary Aggregation

### 1. Task / Objective

Implement a summary endpoint using MongoDB aggregation to calculate all-time expenses, current-month expenses, category-wise spending and monthly spending.

### 2. Prompt Given to Code0

Implement `GET /api/expenses/summary` using separate MongoDB aggregation pipelines for:

- All-time expense total and count.
- Current-month expense total and count.
- Category-wise totals and counts.
- Monthly totals and counts.

Use `Promise.all()` to execute the pipelines in parallel. Handle empty collections, round monetary values to two decimal places, and register the summary route before the dynamic `/:id` route.

### 3. What Code0 Generated

- Added `getExpenseSummary` to `expenseController.js`.
- Created four separate aggregation pipelines.
- Used `$match`, `$group`, `$sum`, `$sort` and `$project`.
- Used `Promise.all()` for parallel aggregation execution.
- Added default zero values and empty arrays for empty collections.
- Registered `/summary` before `/:id` in `expenseRoutes.js`.

### 4. What I Independently Verified

Compared the summary response against independently calculated seed-data totals.

**Original seed-data results:**

- All-time total: ₹33,180 across 11 expenses.
- December 2026 total: ₹20,080 across 8 expenses.
- Category-wise totals:
  - Rent: ₹24,000
  - Food: ₹3,250
  - Shopping: ₹2,500
  - Bills: ₹1,800
  - Other: ₹600
  - Transport: ₹580
  - Health: ₹450
- Monthly totals:
  - November 2026: ₹13,100 across 3 expenses.
  - December 2026: ₹20,080 across 8 expenses.

Also performed additional tests:

1. Added a temporary ₹100 Food expense and verified that the relevant totals increased correctly.
2. Deleted the temporary expense and verified that the original totals were restored.
3. Emptied the MongoDB collection and confirmed that the endpoint returned zero totals and empty arrays.
4. Restored the seed data using `node src/scripts/seed.js`.
5. Verified that the original summary results were restored.

### 5. Outcome

The summary endpoint passed normal-data, data-modification and empty-collection tests. Aggregation results matched the independently calculated expected values.

---

## Activity 7: Backend Cleanup and Code Audit

### 1. Task / Objective

Review and clean every file under `server/src/` without changing existing API functionality or response formats.

### 2. Prompt Given to Code0

Review every file and subfolder inside `server/src/`.

Perform a cleanup audit covering:

- Unnecessary console statements.
- Unused imports and variables.
- Dead code and obsolete comments.
- CommonJS consistency.
- Route and middleware ordering.
- Existing validation and error handling.

Retain `scripts/testModel.js` and `scripts/seed.js` as standalone development utilities. Do not add dependencies, redesign the application or modify files outside `server/src/`.

Run syntax checks on all JavaScript files after cleanup.

### 3. What Code0 Changed

- Removed redundant comments from startup, application, controller and route files.
- Renamed unused error-middleware parameters.
- Improved naming and formatting in `scripts/seed.js`.
- Retained `models/Expense.js` without changes.
- Retained `scripts/testModel.js` and `scripts/seed.js`.
- Preserved existing API behavior and response formats.

### 4. What I Independently Verified

- Reviewed Code0's file-by-file cleanup summary.
- Confirmed that all nine JavaScript files passed `node --check`.
- Confirmed that both utility scripts were retained.
- Confirmed that the scripts are standalone utilities and are not imported by server startup code.
- Checked that route ordering and existing validation/error handling were preserved.

### 5. Outcome

The backend cleanup was completed successfully. All nine JavaScript files passed syntax checks, and no API behavior changes were intended.

---

## Overall Backend Development Status

The backend implementation includes:

- Express server and MongoDB connection.
- Expense Mongoose model and schema validation.
- Create, read, update and delete endpoints.
- Category and date-range filtering.
- Case-insensitive title search.
- Pagination.
- MongoDB aggregation-based spending summaries.
- Centralized error handling.
- Standalone model validation and database seeding scripts.

All implemented backend endpoints and features were independently tested using Thunder Client, MongoDB Compass and standalone validation scripts.




## Activity 8: Frontend API Integration and Expense List (Step 2.2)

### Prompt Given to Code0

Read `DECISIONS.md`. The backend API is complete and running at `http://localhost:5000/api`. Do not modify anything in `server/`.

Create the following inside `client/src/`:

1. `api/expenses.js` – Configure an Axios instance using `VITE_API_URL`, implement six API functions for expense CRUD and summary operations, and add a response interceptor for API error handling.
2. `components/ExpenseList.jsx` – Create a presentational component supporting loading, error/retry, empty, and populated table states. Format amounts in INR and dates using UTC.
3. `pages/Expenses.jsx` – Manage expenses, loading, and error state; fetch expenses on mount with a limit of 100.
4. Update `App.jsx` to render the Expenses page and add readable CSS in `index.css`.

Use functional components and hooks. Do not add a routing library or dependencies. Keep data fetching outside `ExpenseList`.

### What Code0 Generated

- Axios API module with six API functions and error interceptor.
- Presentational ExpenseList component.
- Expenses page with state management and API fetching.
- Updated App.jsx and index.css.

### Independent Review and Verification

- Reviewed the separation of state management in `Expenses.jsx` and presentation in `ExpenseList.jsx`.
- Verified populated, loading, error/retry, and empty states.
- Verified INR formatting and UTC date display.
- Confirmed that the API request reaches the backend.
- Tested error handling by stopping the backend and retrying after restarting it.
- Tested the empty state by temporarily dropping the MongoDB expenses collection.
- No changes were required to the backend.

### Outcome

Code0 successfully implemented the requested frontend API integration and expense list. Manual acceptance tests passed, and both `npm run lint` and `npm run build` completed successfully.


### Activity 9: Add and Edit Expense Form (Step 2.3)

**Prompt given to Code0:**

Implement a reusable `ExpenseForm.jsx` component supporting both adding and editing expenses.

Requirements:
- Include controlled fields for title, amount, category, date, and notes.
- Implement client-side validation matching the backend validation rules.
- Use the seven supported expense categories.
- Prevent future dates and calculate today's date using local date parts.
- Support both Add Expense and Edit Expense modes.
- Display API validation errors and normal submission errors above the form.
- Preserve entered values when submission fails.
- Disable submission while a request is in progress.
- Integrate the form with `Expenses.jsx` and existing expense API functions.
- Add Edit buttons to the expense list.
- Support cancelling edit mode.
- After successful creation or update, refresh the expense list and return to Add Expense mode.
- Display a success message that disappears after three seconds.
- Use React hooks, existing dependencies, and existing project structure.
- Do not modify backend files or install additional packages.

**Code0-generated files:**
- `client/src/components/ExpenseForm.jsx`
- `client/src/components/ExpenseList.jsx`
- `client/src/pages/Expenses.jsx`
- `client/src/index.css`

**Outcome:** Code0 implemented the reusable add/edit form, validation, expense-list editing controls, and page integration.


Update `CODE0_LOG.md` with the Step 2.4 activity.

Add a new activity documenting only:

1. The exact prompt/task given to Code0 for implementing expense deletion with confirmation.
2. What Code0 generated or modified:
   - `client/src/components/ExpenseList.jsx`
   - `client/src/pages/Expenses.jsx`
   - Delete button with confirmation using `window.confirm`.
   - Per-row button disabling during deletion.
   - Success and error handling, including 404 handling and list refresh.
   - Resetting the form when the currently edited expense is deleted.

Do not include:
- Antigravity prompts or activity.
- Manual code corrections.
- Manual acceptance test results.
- Lint/build results.
- General project progress.

Preserve all existing log entries and formatting. Do not modify any other file.


## Activity 10: Add Filters, Search and Pagination to Expense List

**Prompt given to Code0:**
Implement Step 2.5 – Filters, Search and Pagination UI for the Expense Tracker. Read `DECISIONS.md` first and follow the existing API design. Do not modify the server.

Add:
- `Filters.jsx` with category, date range, title search and Clear Filters.
- Pagination with Previous/Next, current page, total pages and total expense count.
- Page size of 10 expenses.
- Debounced title search (approximately 400 ms).
- API requests using the existing `getExpenses()` function with filters, page and limit.
- Reset pagination to page 1 whenever a filter changes.
- Prevent API requests when the From date is later than the To date.
- Handle stale API responses using an effect cleanup flag.
- Preserve current filters and page after create, edit and delete operations.
- Automatically move to the last valid page if the current page becomes invalid after deletion.
- Display separate empty states for no expenses and no matching filtered results.

Use React hooks only. Do not install additional packages or change server code.

**Additional prompt given to Code0 (loading-state correction):**
Fix the loading issue in the Expenses page where the expense list briefly appears and then remains stuck on Loading. The debounce timer should only update `appliedSearch` and must not change the loading state. Set loading to true when a valid API request actually starts inside the data-fetching effect. Preserve the existing debounce, stale-response cleanup, date validation, filters, pagination and CRUD functionality. Do not modify server code or unrelated files.

**What Code0 generated/modified:**
- Created `client/src/components/Filters.jsx` for category, date and title filters.
- Updated `client/src/components/ExpenseList.jsx` with pagination controls and total expense information.
- Updated `client/src/pages/Expenses.jsx` to manage filters, debounced search, pagination, API fetching and loading states.
- Updated `client/src/index.css` for filter and pagination styling.
- Corrected the loading-state handling so the debounce timer does not leave the page stuck in Loading.

## Activity 11: Build Dashboard with Summary Cards, Category Chart and Monthly Table

**Prompt given to Code0:**

Read DECISIONS.md and the Summary endpoint section. The server is complete; do not touch server/. The Expenses page works; do not break it.

Add a Dashboard page using getSummary() with the following components and functionality:

1. `SummaryCards.jsx`: Display monthly spending, all-time total and top category.
2. `CategoryChart.jsx`: Create a horizontal CSS bar chart showing category totals and percentages, with division-by-zero protection.
3. Add a monthly summary table displaying month, expense count and total, newest month first.
4. `Dashboard.jsx`: Fetch summary data on mount and display loading, error with Retry, and empty states.
5. Update `App.jsx` with Dashboard and Expenses tabs using React state, without a routing library. Render only the active page and make Dashboard the default tab.

Format currency using the Indian locale and INR. Generate month labels from year and month values using UTC to avoid timezone-related month shifts.

Use React hooks only. Do not install additional packages or modify server code.

**What Code0 generated/modified:**

- Created `client/src/components/SummaryCards.jsx`.
- Created `client/src/components/CategoryChart.jsx`.
- Created `client/src/pages/Dashboard.jsx`.
- Updated `client/src/App.jsx` with Dashboard and Expenses tabs.
- Updated `client/src/index.css` with dashboard and chart styling.