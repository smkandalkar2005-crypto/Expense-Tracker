# Code0 Development Log

This document records the prompts given to Code0 during the development of the Expense Tracker, the code or functionality generated, and any issues encountered after implementation.

Repeated submissions of the same prompt due to connectivity or authentication problems are counted as one activity.

---

## Activity 1: Express Server Foundation

**Prompt given:** Set up the Express server foundation inside `server/src/`. Create the MongoDB connection module, Express application, health-check endpoint and server startup file using CommonJS.

**What Code0 generated:**
- `server/src/config/db.js`
- `server/src/app.js`
- `server/src/server.js`

Implemented MongoDB connection using Mongoose, Express middleware, CORS, the health endpoint and server startup.

**Errors after prompt:** No major implementation errors reported.

**Outcome:** Backend foundation created and syntax checked.

---

## Activity 2: Create/List APIs and Centralized Error Handling

**Prompt given:** Implement POST and GET expense endpoints, expense routes, centralized error handling and a standard 404 response. Only allow the specified expense fields when creating records.

**What Code0 generated:**
- `server/src/controllers/expenseController.js`
- `server/src/routes/expenseRoutes.js`
- `server/src/middleware/errorHandler.js`
- Updates to `server/src/app.js`

Implemented expense creation and listing, field whitelisting, Mongoose validation error handling, CastError handling, malformed JSON handling and unknown-route handling.

**Errors after prompt:** No major implementation errors reported.

**Outcome:** Create and list endpoints implemented.

---

## Activity 3: Get, Update and Delete Expense APIs

**Prompt given:** Add GET by ID, PUT update and DELETE endpoints. Validate ObjectIds, return 404 for missing expenses, ignore unknown fields and enable update validators.

**What Code0 generated:**
- Updated `server/src/controllers/expenseController.js`
- Updated `server/src/routes/expenseRoutes.js`

Implemented individual expense retrieval, partial updates and deletion.

**Errors after prompt:** No major implementation errors reported.

**Outcome:** Backend CRUD functionality completed.

---

## Activity 4: Backend Filtering, Search and Pagination

**Prompt given:** Upgrade the GET expenses endpoint to support category filtering, inclusive date ranges, case-insensitive title search, pagination and appropriate validation.

**What Code0 generated:**
- Updated `server/src/controllers/expenseController.js`

Implemented:
- Category filtering using the model's enum.
- Date-range filtering.
- Escaped regular-expression title search.
- Pagination with a maximum limit of 100.
- Sorting by date and creation time.
- Matching total count and pagination metadata.

**Errors after prompt:** No major implementation error reported during initial implementation.

**Outcome:** Backend filtering, search and pagination implemented and manually verified.

---

## Activity 5: Expense Summary Aggregation

**Prompt given:** Add GET `/api/expenses/summary` using separate MongoDB aggregation pipelines for all-time totals, current-month totals, category totals and monthly totals.

**What Code0 generated:**
- Updated `server/src/controllers/expenseController.js`
- Updated `server/src/routes/expenseRoutes.js`

Implemented four aggregation pipelines using `Promise.all`, rounded monetary totals and empty-data fallbacks.

**Errors after prompt:** During implementation, the current-month aggregation response needed a correction to include the required `YYYY-MM` month label.

**Correction:** Code0 updated the aggregation response before final verification.

**Outcome:** Summary endpoint implemented and verified.

*Note: The same summary prompt was submitted again during a connectivity/session issue. It is counted as one activity.*

---

## Activity 6: Backend Cleanup Audit

**Prompt given:** Review every file inside `server/src/` and perform a cleanup audit without changing existing API behavior.

**What Code0 generated or modified:**
- `server/src/server.js`
- `server/src/app.js`
- `server/src/config/db.js`
- `server/src/controllers/expenseController.js`
- `server/src/routes/expenseRoutes.js`
- `server/src/middleware/errorHandler.js`
- `server/src/scripts/seed.js`

Removed redundant comments, renamed unused middleware parameters and improved script formatting.

The Expense model and standalone validation script were retained.

**Errors after prompt:** No API behavior regressions were reported.

**Outcome:** Backend cleanup completed. Syntax checks passed for all nine JavaScript files.

---

## Activity 7: Frontend API Integration and Expense List

**Prompt given:** Create the Axios API service, expense list component and Expenses page. Add loading, error, retry, empty and populated states. Use Indian currency formatting and UTC date formatting.

**What Code0 generated:**
- `client/src/api/expenses.js`
- `client/src/components/ExpenseList.jsx`
- `client/src/pages/Expenses.jsx`
- Updated `client/src/App.jsx`
- Updated `client/src/index.css`

Implemented API functions for expense operations, response error normalization and the initial expense-list interface.

**Errors after prompt:** Initial ESLint checks identified two React/JavaScript issues involving an unnecessary initial assignment and synchronous state setup.

**Correction:** Code0 adjusted the implementation and reran lint and production build.

**Outcome:** Frontend API integration and expense list completed. Lint and build passed.

*Note: The same prompt was submitted more than once because of Code0 connectivity and authentication issues. Duplicate submissions are counted as one activity.*

---

## Activity 8: Add/Edit Expense Form

**Prompt given:** Create a reusable controlled ExpenseForm component for adding and editing expenses, including client-side validation, API error handling and form-state management.

**What Code0 generated:**
- `client/src/components/ExpenseForm.jsx`
- Updated `client/src/components/ExpenseList.jsx`
- Updated `client/src/pages/Expenses.jsx`
- Updated `client/src/index.css`

Implemented:
- Add and edit modes.
- Title, amount, category, date and notes fields.
- Client-side validation.
- Edit and cancel actions.
- Success messages.
- API validation error display.

**Errors after prompt:** Initial lint checks identified effect-driven resets and an unused helper.

**Correction:** Code0 changed the form remounting approach and adjusted asynchronous state handling to satisfy lint.

**Additional manual correction:** The form reset behavior and empty API error-details fallback were subsequently reviewed and corrected manually.

**Outcome:** Add/edit functionality implemented, with manual acceptance testing completed.

---

## Activity 9: Delete Expense Functionality

**Prompt given:** Add a Delete button to each expense row with confirmation, pending-state handling, success/error messages and appropriate behavior when the currently edited expense is deleted.

**What Code0 generated:**
- Updated `client/src/components/ExpenseList.jsx`
- Updated `client/src/pages/Expenses.jsx`
- Updated `client/src/index.css`

Implemented:
- Delete confirmation showing expense title and amount.
- Per-row button disabling during deletion.
- Success handling.
- 404 handling with list refresh.
- Resetting edit mode when the currently edited expense is deleted.

**Errors after prompt:** No major implementation errors reported.

**Outcome:** Delete functionality implemented and all five manual acceptance scenarios passed.

---

## Activity 10: Frontend Filters, Search and Pagination

**Prompt given:** Add category and date filters, debounced title search, pagination controls, empty states and request handling to the Expenses page. Preserve existing CRUD functionality.

**What Code0 generated:**
- `client/src/components/Filters.jsx`
- Updated `client/src/components/ExpenseList.jsx`
- Updated `client/src/pages/Expenses.jsx`
- Updated `client/src/index.css`

Implemented:
- Category and date filters.
- Title search with approximately 400 ms debounce.
- Ten records per page.
- Previous/Next pagination.
- Clear filters.
- Invalid date-range handling.
- Stale-response protection.
- Refresh after create, edit and delete.

**Error after prompt:** The expense list initially appeared and then remained stuck on "Loading expenses".

**Root cause:** The search debounce effect called `setLoading(true)` after its timer completed, even when the search value was empty and no new API request was triggered.

**Outcome:** The initial implementation required an additional corrective prompt, recorded separately below. After correction, all 11 manual acceptance scenarios passed.

---

## Activity 11: Dashboard

**Prompt given:** Create a Dashboard using the existing summary API. Display monthly spending, all-time totals, top category, category-wise bars and monthly spending history. Add Dashboard and Expenses tabs.

**What Code0 generated:**
- `client/src/components/SummaryCards.jsx`
- `client/src/components/CategoryChart.jsx`
- `client/src/pages/Dashboard.jsx`
- Updated `client/src/App.jsx`
- Updated `client/src/index.css`

Implemented:
- Summary cards.
- CSS-based category bars.
- Monthly spending table.
- Loading, error, retry and empty states.
- Dashboard as the default page.
- Tab-based navigation that fetches fresh summary data when Dashboard is reopened.

**Errors after prompt:** An initial file-edit attempt was not applied. Code0 continued with the implementation and completed the task.

**Outcome:** Dashboard implemented. Lint, build and all eight manual acceptance scenarios passed.

---

## Activity 12: Automated API Testing

**Prompt given:** Create Jest and Supertest integration tests using `mongodb-memory-server`. Cover expense CRUD, filtering, search, pagination, summary aggregation and unknown routes. Verify database state for write operations.

**What Code0 generated:**
- `server/src/tests/expense.test.js`

Created a test suite containing 36 automated API tests.

The tests use the Express app exported from `app.js` and an isolated in-memory MongoDB instance.

**Errors after prompt:**

1. Code0's initial test run failed during Mongoose connection with:

   `Missing required sub-document 'driver' in the client metadata document`

2. The default in-memory MongoDB version was incompatible with the installed runtime combination. Code0 attempted a MongoDB version pin, but the connection issue persisted.

3. After the test setup was corrected, 35 of 36 tests passed. The operator-shaped query test expected HTTP 400 but received HTTP 200.

**Corrections and manual changes:**
- The test connection setup was adjusted using the Node.js OS runtime adapter.
- The expense controller was manually updated to reject unknown query parameters, including operator-shaped query input.
- The full suite was rerun successfully.

**Outcome:** All 36 automated API tests passed. A separate individual test also passed.

---

# Additional Corrective Prompt: Expense List Loading Issue

This was a separate prompt given after Activity 10, specifically to correct the loading issue.

**Prompt given:** Fix the persistent loading issue in `client/src/pages/Expenses.jsx`.

Requirements included:
- Remove loading-state changes from the debounce timer.
- Let the debounce timer update only the applied search value.
- Set loading to true when a valid API request actually starts.
- Preserve existing filters, pagination, stale-response protection and CRUD behavior.
- Do not modify server files.
- Run frontend lint and production build.

**What Code0 modified:**
- `client/src/pages/Expenses.jsx`

**Correction implemented:**
The debounce timer now updates only the applied search value. The data-fetching effect manages loading state immediately before starting a valid API request.

**Outcome:** The persistent loading issue was fixed. Frontend lint and production build passed.

---

# Review-Only Prompt: Expense Model

The model was also reviewed against `DECISIONS.md`.

**Prompt given:** Review the Expense Mongoose model for required fields, types, validation rules, category enum, date validation, timestamps and descending date index. Do not modify any files.

**What Code0 did:** Inspected the model and reported that the requirements were satisfied, along with potential edge cases involving positive amounts below 0.01 and date/time interpretation.

**Outcome:** Review only. No files were modified.

---

## Final Summary

Code0 was used as a development assistant for backend setup, API implementation, frontend components, dashboard functionality and automated tests.

The implementation was independently reviewed through:
- Manual API testing.
- Frontend acceptance testing.
- MongoDB Compass verification.
- Jest/Supertest integration tests.
- ESLint checks.
- Production builds.
- Representative mutation testing.

Manual corrections were made where necessary. The final implementation and its behavior were verified separately rather than relying solely on Code0's generated output.