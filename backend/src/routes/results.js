const express = require("express");
const db = require("../db/connection");

const router = express.Router();

router.get("/", (req, res) => {
  const { department, userId } = req.query;
  const filters = [];
  const params = [];

  if (department) {
    filters.push("u.department = ?");
    params.push(department);
  }
  if (userId) {
    filters.push("qa.user_id = ?");
    params.push(userId);
  }

  filters.push("qa.submitted_at IS NOT NULL");
  const whereClause = `WHERE ${filters.join(" AND ")}`;
  const sql = `
    SELECT
      qa.id,
      qa.user_id,
      u.name AS user_name,
      u.roll_no AS user_roll,
      u.department,
      qa.quiz_id,
      q.title AS quiz_title,
      qa.score,
      qa.total_questions AS totalQuestions,
      qa.time_taken AS timeTaken,
      qa.submitted_at AS timestamp
    FROM quiz_attempts qa
    JOIN users u ON u.id = qa.user_id
    JOIN quizzes q ON q.id = qa.quiz_id
    ${whereClause}
    ORDER BY qa.submitted_at DESC
  `;

  db.all(sql, params, (error, rows) => {
    if (error) return res.status(500).json({ message: "Failed to load results." });
    return res.json(rows);
  });
});

router.get("/wrong-answers", (_req, res) => {
  const sql = `
    SELECT
      qa.id AS attempt_id,
      u.name AS user_name,
      u.roll_no AS user_roll,
      u.department,
      qz.title AS quiz_title,
      q.question_text,
      q.option_a,
      q.option_b,
      q.option_c,
      q.option_d,
      aq.selected_option,
      q.correct_option,
      qa.submitted_at
    FROM attempt_questions aq
    JOIN quiz_attempts qa ON qa.id = aq.attempt_id
    JOIN users u ON u.id = qa.user_id
    JOIN quizzes qz ON qz.id = qa.quiz_id
    JOIN questions q ON q.id = aq.question_id
    WHERE qa.submitted_at IS NOT NULL
      AND aq.is_correct = 0
    ORDER BY qa.submitted_at DESC
    LIMIT 200
  `;

  db.all(sql, [], (error, rows) => {
    if (error) return res.status(500).json({ message: "Failed to load wrong answer analytics." });
    return res.json(rows);
  });
});

module.exports = router;
