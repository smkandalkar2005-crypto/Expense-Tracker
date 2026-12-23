const os = require("os");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const app = require("../app");
const Expense = require("../models/Expense");

let mongoServer;

const validExpense = {
  title: "Lunch",
  amount: 150,
  category: "Food",
  date: "2020-06-15T12:00:00.000Z",
  notes: "Lunch with friends",
};

const createExpense = (overrides = {}) =>
  Expense.create({ ...validExpense, ...overrides });

const expectValidationError = (response) => {
  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
  expect(response.body.message).toBe("Validation failed");
  expect(Array.isArray(response.body.errors)).toBe(true);
  expect(response.body.errors.length).toBeGreaterThan(0);
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: { os },
  });
}, 180000);

beforeEach(async () => {
  await Expense.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("POST /api/expenses", () => {
  it("creates a valid expense and persists the returned data", async () => {
    const response = await request(app)
      .post("/api/expenses")
      .send(validExpense);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      success: true,
      data: {
        title: validExpense.title,
        amount: validExpense.amount,
        category: validExpense.category,
        date: validExpense.date,
        notes: validExpense.notes,
      },
    });

    const saved = await Expense.findById(response.body.data._id).lean();
    expect(saved).toMatchObject({
      title: validExpense.title,
      amount: validExpense.amount,
      category: validExpense.category,
      notes: validExpense.notes,
    });
    expect(await Expense.countDocuments()).toBe(1);
  });

  it("rejects invalid titles without saving an expense", async () => {
    for (const title of ["x", "x".repeat(101)]) {
      const response = await request(app)
        .post("/api/expenses")
        .send({ ...validExpense, title });

      expectValidationError(response);
      expect(await Expense.countDocuments()).toBe(0);
    }
  });

  it.each([
    ["zero", 0],
    ["negative", -1],
    ["above the maximum", 10000001],
  ])("rejects an amount that is %s without saving", async (_label, amount) => {
    const response = await request(app)
      .post("/api/expenses")
      .send({ ...validExpense, amount });

    expectValidationError(response);
    expect(await Expense.countDocuments()).toBe(0);
  });

  it("accepts the maximum allowed amount", async () => {
    const response = await request(app)
      .post("/api/expenses")
      .send({ ...validExpense, amount: 10000000 });

    expect(response.status).toBe(201);
    expect(response.body.data.amount).toBe(10000000);
    expect(await Expense.countDocuments()).toBe(1);
  });

  it("rejects an invalid category without saving an expense", async () => {
    const response = await request(app)
      .post("/api/expenses")
      .send({ ...validExpense, category: "Travel" });

    expectValidationError(response);
    expect(await Expense.countDocuments()).toBe(0);
  });

  it("rejects a future date without saving an expense", async () => {
    const futureDate = new Date(Date.now() + 2 * 86400000).toISOString();
    const response = await request(app)
      .post("/api/expenses")
      .send({ ...validExpense, date: futureDate });

    expectValidationError(response);
    expect(await Expense.countDocuments()).toBe(0);
  });

  it("rejects notes longer than 300 characters without saving", async () => {
    const response = await request(app)
      .post("/api/expenses")
      .send({ ...validExpense, notes: "n".repeat(301) });

    expectValidationError(response);
    expect(await Expense.countDocuments()).toBe(0);
  });

  it("ignores extra request fields", async () => {
    const response = await request(app)
      .post("/api/expenses")
      .send({ ...validExpense, unexpected: "not stored" });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).not.toHaveProperty("unexpected");

    const saved = await Expense.findById(response.body.data._id).lean();
    expect(saved).not.toHaveProperty("unexpected");
    expect(await Expense.countDocuments()).toBe(1);
  });
});

describe("GET /api/expenses/:id", () => {
  it("returns an existing expense", async () => {
    const expense = await createExpense();

    const response = await request(app).get(`/api/expenses/${expense.id}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      data: { _id: expense.id, title: expense.title, amount: expense.amount },
    });
  });

  it("returns 400 for a malformed id", async () => {
    const response = await request(app).get("/api/expenses/not-an-id");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: 'Invalid value for field "_id"',
    });
  });

  it("returns 404 for a valid id that is not in the database", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const response = await request(app).get(`/api/expenses/${missingId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Expense not found",
    });
  });
});

describe("PUT /api/expenses/:id", () => {
  it("updates only sent fields and ignores unknown fields", async () => {
    const expense = await createExpense();

    const response = await request(app)
      .put(`/api/expenses/${expense.id}`)
      .send({ title: "Dinner", unexpected: "not stored" });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      data: {
        _id: expense.id,
        title: "Dinner",
        amount: validExpense.amount,
        category: validExpense.category,
        notes: validExpense.notes,
      },
    });
    expect(response.body.data).not.toHaveProperty("unexpected");

    const saved = await Expense.findById(expense.id).lean();
    expect(saved.title).toBe("Dinner");
    expect(saved.amount).toBe(validExpense.amount);
    expect(saved).not.toHaveProperty("unexpected");
  });

  it("rejects an invalid amount without changing the saved document", async () => {
    const expense = await createExpense();

    const response = await request(app)
      .put(`/api/expenses/${expense.id}`)
      .send({ amount: -50 });

    expectValidationError(response);
    const saved = await Expense.findById(expense.id).lean();
    expect(saved.amount).toBe(expense.amount);
    expect(saved.title).toBe(expense.title);
  });

  it("returns 404 when updating an unknown id", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .put(`/api/expenses/${missingId}`)
      .send({ title: "Dinner" });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Expense not found",
    });
    expect(await Expense.countDocuments()).toBe(0);
  });
});

describe("DELETE /api/expenses/:id", () => {
  it("deletes the document and returns 404 when deleted again", async () => {
    const expense = await createExpense();

    const response = await request(app).delete(`/api/expenses/${expense.id}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Expense deleted",
    });
    expect(await Expense.findById(expense.id)).toBeNull();

    const secondResponse = await request(app).delete(
      `/api/expenses/${expense.id}`
    );
    expect(secondResponse.status).toBe(404);
    expect(secondResponse.body).toEqual({
      success: false,
      message: "Expense not found",
    });
  });
});

describe("GET /api/expenses", () => {
  it("returns expenses sorted by date descending", async () => {
    await createExpense({
      title: "Older",
      date: "2020-01-01T12:00:00.000Z",
    });
    await createExpense({
      title: "Newer",
      date: "2020-03-01T12:00:00.000Z",
    });
    await createExpense({
      title: "Middle",
      date: "2020-02-01T12:00:00.000Z",
    });

    const response = await request(app).get("/api/expenses");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      count: 3,
      total: 3,
      page: 1,
      limit: 10,
      totalPages: 1,
    });
    expect(response.body.data.map((expense) => expense.title)).toEqual([
      "Newer",
      "Middle",
      "Older",
    ]);
  });

  it("filters expenses by category", async () => {
    await createExpense({ title: "Meal", category: "Food" });
    await createExpense({ title: "Bus", category: "Transport" });

    const response = await request(app)
      .get("/api/expenses")
      .query({ category: "Food" });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, count: 1, total: 1 });
    expect(response.body.data.map((expense) => expense.category)).toEqual([
      "Food",
    ]);
  });

  it("includes expenses on both whole-day date boundaries", async () => {
    await createExpense({
      title: "Start of range",
      date: new Date(2020, 0, 10, 0, 0, 0, 0),
    });
    await createExpense({
      title: "End of range",
      date: new Date(2020, 0, 11, 23, 59, 59, 999),
    });
    await createExpense({
      title: "Outside range",
      date: new Date(2020, 0, 12, 0, 0, 0, 0),
    });

    const response = await request(app)
      .get("/api/expenses")
      .query({ from: "2020-01-10", to: "2020-01-11" });

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(2);
    expect(response.body.data.map((expense) => expense.title)).toEqual([
      "End of range",
      "Start of range",
    ]);
  });

  it("matches titles case-insensitively", async () => {
    await createExpense({ title: "Lunch with friends" });
    await createExpense({ title: "Dinner" });

    const response = await request(app)
      .get("/api/expenses")
      .query({ search: "LUNCH" });

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.data[0].title).toBe("Lunch with friends");
  });

  it("escapes regex characters in title search", async () => {
    await createExpense({ title: "Groceries (market)" });
    await createExpense({ title: "A.B item" });
    await createExpense({ title: "axb item" });

    const parenthesesResponse = await request(app)
      .get("/api/expenses")
      .query({ search: "(" });
    expect(parenthesesResponse.status).toBe(200);
    expect(parenthesesResponse.body.data.map((item) => item.title)).toEqual([
      "Groceries (market)",
    ]);

    const dotResponse = await request(app)
      .get("/api/expenses")
      .query({ search: "a.b" });
    expect(dotResponse.status).toBe(200);
    expect(dotResponse.body.data.map((item) => item.title)).toEqual([
      "A.B item",
    ]);
  });

  it("paginates results and returns empty data beyond the last page", async () => {
    await Expense.insertMany(
      Array.from({ length: 23 }, (_, index) => ({
        ...validExpense,
        title: `Expense ${index + 1}`,
        date: new Date(Date.UTC(2020, 0, index + 1, 12)),
      }))
    );

    const firstPage = await request(app)
      .get("/api/expenses")
      .query({ page: 1, limit: 10 });
    expect(firstPage.status).toBe(200);
    expect(firstPage.body).toMatchObject({
      count: 10,
      total: 23,
      page: 1,
      limit: 10,
      totalPages: 3,
    });
    expect(firstPage.body.data).toHaveLength(10);

    const lastPage = await request(app)
      .get("/api/expenses")
      .query({ page: 3, limit: 10 });
    expect(lastPage.status).toBe(200);
    expect(lastPage.body).toMatchObject({
      count: 3,
      total: 23,
      page: 3,
      limit: 10,
      totalPages: 3,
    });
    expect(lastPage.body.data).toHaveLength(3);

    const pastEnd = await request(app)
      .get("/api/expenses")
      .query({ page: 4, limit: 10 });
    expect(pastEnd.status).toBe(200);
    expect(pastEnd.body).toMatchObject({
      count: 0,
      total: 23,
      page: 4,
      limit: 10,
      totalPages: 3,
      data: [],
    });
  });

  it("caps the requested page size at 100", async () => {
    await Expense.insertMany(
      Array.from({ length: 105 }, (_, index) => ({
        ...validExpense,
        title: `Expense ${index + 1}`,
      }))
    );

    const response = await request(app)
      .get("/api/expenses")
      .query({ limit: 150 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      count: 100,
      total: 105,
      page: 1,
      limit: 100,
      totalPages: 2,
    });
    expect(response.body.data).toHaveLength(100);
  });

  it.each([
    ["an invalid category", { category: "Games" }],
    ["an invalid from date", { from: "not-a-date" }],
    ["an invalid to date", { to: "2020-02-30" }],
    ["a zero page", { page: 0 }],
    ["a nonnumeric page", { page: "nope" }],
    ["a zero limit", { limit: 0 }],
    ["a nonnumeric limit", { limit: "many" }],
  ])("rejects %s with a 400 response", async (_label, query) => {
    const response = await request(app).get("/api/expenses").query(query);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(typeof response.body.message).toBe("string");
  });

  it("rejects operator-shaped category query input", async () => {
    const response = await request(app).get(
      "/api/expenses?category%5B%24ne%5D=Food"
    );

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(typeof response.body.message).toBe("string");
  });
});

describe("GET /api/expenses/summary", () => {
  it("returns the summary route instead of treating summary as an id", async () => {
    const response = await request(app).get("/api/expenses/summary");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
  });

  it("returns correct totals by category and month", async () => {
    const now = new Date();
    const currentMonthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 12)
    );
    const previousMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 15, 12)
    );
    const monthLabel = `${currentMonthStart.getUTCFullYear()}-${String(
      currentMonthStart.getUTCMonth() + 1
    ).padStart(2, "0")}`;

    await createExpense({
      title: "Current groceries",
      amount: 100,
      category: "Food",
      date: currentMonthStart,
    });
    await createExpense({
      title: "Current dinner",
      amount: 200,
      category: "Food",
      date: new Date(currentMonthStart.getTime() + 3600000),
    });
    await createExpense({
      title: "Previous rent",
      amount: 50,
      category: "Rent",
      date: previousMonth,
    });

    const response = await request(app).get("/api/expenses/summary");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        total: { amount: 350, count: 3 },
        thisMonth: { month: monthLabel, amount: 300, count: 2 },
        byCategory: [
          { category: "Food", total: 300, count: 2 },
          { category: "Rent", total: 50, count: 1 },
        ],
        byMonth: [
          {
            year: previousMonth.getUTCFullYear(),
            month: previousMonth.getUTCMonth() + 1,
            total: 50,
            count: 1,
          },
          {
            year: currentMonthStart.getUTCFullYear(),
            month: currentMonthStart.getUTCMonth() + 1,
            total: 300,
            count: 2,
          },
        ],
      },
    });
  });

  it("returns zero totals and empty breakdowns when there are no expenses", async () => {
    const now = new Date();
    const monthLabel = `${now.getUTCFullYear()}-${String(
      now.getUTCMonth() + 1
    ).padStart(2, "0")}`;

    const response = await request(app).get("/api/expenses/summary");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        total: { amount: 0, count: 0 },
        thisMonth: { month: monthLabel, amount: 0, count: 0 },
        byCategory: [],
        byMonth: [],
      },
    });
  });
});

describe("unknown routes", () => {
  it("returns a standard 404 response", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Route not found",
    });
  });
});
