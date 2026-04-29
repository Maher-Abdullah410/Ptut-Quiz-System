const request = require("supertest");
const express = require("express");
const db = require("./db/connection");

const quizRoutes = require("./routes/quizzes");
const authRoutes = require("./routes/auth");
const resultRoutes = require("./routes/results");

const app = express();
app.use(express.json());
app.use("/api/quizzes", quizRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/results", resultRoutes);
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

beforeAll((done) => {
  db.run("DELETE FROM users", [], done);
});

afterAll((done) => {
  db.close(done);
});

describe("Auth API Tests", () => {
  test("1 - login should reject missing email/password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "", password: "" });
    expect(res.status).toBe(400);
    expect(res.body.message).toContain("required");
  });

  test("2 - signup should reject missing fields", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "", email: "" });
    expect(res.status).toBe(400);
    expect(res.body.message).toContain("required");
  });

  test("3 - signup should create new user", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({
        name: "John Doe",
        email: "john@test.com",
        password: "password123",
        roll_no: "CS001",
        department: "IT",
        role: "student"
      });
    expect(res.status).toBe(201);
    expect(res.body.user).toHaveProperty("id");
    expect(res.body.user.email).toBe("john@test.com");
  });

  test("4 - login should authenticate valid user", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "john@test.com", password: "password123" });
    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty("email", "john@test.com");
  });

  test("5 - login should reject invalid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "john@test.com", password: "wrongpass" });
    expect(res.status).toBe(401);
    expect(res.body.message).toContain("Invalid");
  });
});

describe("Quiz API Tests", () => {
  test("6 - get quizzes should return list", async () => {
    const res = await request(app).get("/api/quizzes");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("7 - create quiz should reject invalid department", async () => {
    const res = await request(app)
      .post("/api/quizzes")
      .send({
        title: "Test Quiz",
        department: "InvalidDept",
        questions: [{ text: "Q1", options: ["A", "B", "C", "D"], correctAnswer: 0 }]
      });
    expect(res.status).toBe(400);
    expect(res.body.message).toContain("Invalid");
  });

  test("8 - create quiz should reject without questions", async () => {
    const res = await request(app)
      .post("/api/quizzes")
      .send({
        title: "Quiz No Questions",
        department: "IT",
        questions: []
      });
    expect(res.status).toBe(400);
    expect(res.body.message).toContain("required");
  });

  test("9 - create quiz should succeed with valid data", async () => {
    const res = await request(app)
      .post("/api/quizzes")
      .send({
        title: "Sample Quiz",
        description: "Test quiz",
        department: "IT",
        timeLimit: 30,
        questions: [
          {
            text: "What is 2+2?",
            options: ["3", "4", "5", "6"],
            correctAnswer: 1
          }
        ]
      });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
  });

  test("10 - delete quiz should return 404 for non-existent", async () => {
    const res = await request(app).delete("/api/quizzes/99999");
    expect(res.status).toBe(404);
  });
});