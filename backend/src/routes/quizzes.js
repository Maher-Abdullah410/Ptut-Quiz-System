const express = require("express");
const db = require("../db/connection");

const router = express.Router();
const ALLOWED_DEPARTMENTS = new Set([
  "Automotive",
  "Civil",
  "Architecture",
  "Fashion Design",
  "IT",
  "Software Engineering"
]);

router.get("/", (_req, res) => {
  const sql = `
    SELECT id, title, description, department, time_limit, created_by, is_active, created_at
    FROM quizzes
    ORDER BY id DESC
  `;
  db.all(sql, [], (error, rows) => {
    if (error) {
      return res.status(500).json({ message: "Failed to load quizzes." });
    }
    return res.json(rows);
  });
});

router.get("/:quizId/questions", (req, res) => {
  const { quizId } = req.params;
  const sql = `
    SELECT id, question_text, option_a, option_b, option_c, option_d
    FROM questions
    WHERE quiz_id = ?
    ORDER BY id ASC
  `;

  db.all(sql, [quizId], (error, rows) => {
    if (error) {
      return res.status(500).json({ message: "Failed to load questions." });
    }
    return res.json(rows);
  });
});

router.post("/", (req, res) => {
  const { title, description, department, timeLimit, createdBy, isActive, questions, questionCount } = req.body;

  if (!title || !department || !Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ message: "Title, department, and at least one question are required." });
  }

  if (!ALLOWED_DEPARTMENTS.has(department)) {
    return res.status(400).json({ message: "Invalid department value." });
  }

  const invalidQuestion = questions.some(
    (question) =>
      !question.text ||
      !Array.isArray(question.options) ||
      question.options.length !== 4 ||
      question.options.some((option) => !option) ||
      typeof question.correctAnswer !== "number" ||
      question.correctAnswer < 0 ||
      question.correctAnswer > 3
  );

  if (invalidQuestion) {
    return res.status(400).json({ message: "Each question must have 4 options and a valid correct answer index." });
  }

  const insertQuizSQL = `
    INSERT INTO quizzes (title, description, department, time_limit, created_by, is_active, question_count)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(
    insertQuizSQL,
    [
      title,
      description || null,
      department,
      Number(timeLimit) || 15,
      createdBy || "system",
      isActive === false ? 0 : 1,
      Math.max(1, Number(questionCount) || Math.min(10, questions.length))
    ],
    function onInsert(error) {
    if (error) {
      return res.status(500).json({ message: "Failed to create quiz." });
    }

    const createdQuizId = this.lastID;
    const insertQuestionSQL = `
      INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const runInsertQuestion = (index) => {
      if (index >= questions.length) {
        return res.status(201).json({
          id: createdQuizId,
          title,
          description: description || "",
          department,
          timeLimit: Number(timeLimit) || 15,
          createdBy: createdBy || "system",
          isActive: isActive !== false,
          questionCount: Math.max(1, Number(questionCount) || Math.min(10, questions.length)),
          questions
        });
      }

      const question = questions[index];
      const correctOption = ["A", "B", "C", "D"][question.correctAnswer];

      return db.run(
        insertQuestionSQL,
        [
          createdQuizId,
          question.text,
          question.options[0],
          question.options[1],
          question.options[2],
          question.options[3],
          correctOption
        ],
        (questionError) => {
          if (questionError) {
            return res.status(500).json({ message: "Failed to insert quiz questions." });
          }
          return runInsertQuestion(index + 1);
        }
      );
    };

    return runInsertQuestion(0);
  });
});

router.post("/:quizId/start", (req, res) => {
  const { quizId } = req.params;
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ message: "userId is required." });
  }

  const getQuizSQL = "SELECT id, title, description, department, time_limit, question_count FROM quizzes WHERE id = ?";
  db.get(getQuizSQL, [quizId], (quizError, quizRow) => {
    if (quizError) {
      return res.status(500).json({ message: "Failed to load quiz." });
    }
    if (!quizRow) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    const getRandomQuestionsSQL = `
      SELECT id, question_text, option_a, option_b, option_c, option_d
      FROM questions
      WHERE quiz_id = ?
      ORDER BY RANDOM()
      LIMIT ?
    `;

    db.all(getRandomQuestionsSQL, [quizId, quizRow.question_count], (questionError, questionRows) => {
      if (questionError) {
        return res.status(500).json({ message: "Failed to load quiz questions." });
      }
      if (!questionRows.length) {
        return res.status(400).json({ message: "This quiz has no questions configured." });
      }

      const insertAttemptSQL = "INSERT INTO quiz_attempts (quiz_id, user_id, total_questions) VALUES (?, ?, ?)";
      db.run(insertAttemptSQL, [quizId, userId, questionRows.length], function onAttemptCreate(attemptError) {
        if (attemptError) {
          return res.status(500).json({ message: "Failed to start quiz attempt." });
        }

        const attemptId = this.lastID;
        const insertAttemptQuestionSQL = `
          INSERT INTO attempt_questions (attempt_id, question_id, question_order)
          VALUES (?, ?, ?)
        `;

        const insertAttemptQuestions = (index) => {
          if (index >= questionRows.length) {
            const responseQuestions = questionRows.map((question) => ({
              id: String(question.id),
              text: question.question_text,
              options: [question.option_a, question.option_b, question.option_c, question.option_d]
            }));

            return res.status(201).json({
              attemptId: String(attemptId),
              quiz: {
                id: String(quizRow.id),
                title: quizRow.title,
                description: quizRow.description || "",
                department: quizRow.department,
                timeLimit: quizRow.time_limit
              },
              questions: responseQuestions
            });
          }

          const question = questionRows[index];
          return db.run(insertAttemptQuestionSQL, [attemptId, question.id, index + 1], (insertError) => {
            if (insertError) {
              return res.status(500).json({ message: "Failed to record quiz attempt questions." });
            }
            return insertAttemptQuestions(index + 1);
          });
        };

        return insertAttemptQuestions(0);
      });
    });
  });
});

router.post("/:quizId/submit", (req, res) => {
  const { quizId } = req.params;
  const { attemptId, answers, timeTaken } = req.body;

  if (!attemptId || !answers || typeof answers !== "object") {
    return res.status(400).json({ message: "attemptId and answers are required." });
  }

  const attemptSQL = `
    SELECT qa.id, qa.user_id, qa.submitted_at, q.department, q.title
    FROM quiz_attempts qa
    JOIN quizzes q ON q.id = qa.quiz_id
    WHERE qa.id = ? AND qa.quiz_id = ?
  `;

  db.get(attemptSQL, [attemptId, quizId], (attemptError, attemptRow) => {
    if (attemptError) {
      return res.status(500).json({ message: "Failed to validate quiz attempt." });
    }
    if (!attemptRow) {
      return res.status(404).json({ message: "Quiz attempt not found." });
    }
    if (attemptRow.submitted_at) {
      return res.status(400).json({ message: "Quiz attempt already submitted." });
    }

    const attemptQuestionsSQL = `
      SELECT aq.id AS attempt_question_id, aq.question_id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option
      FROM attempt_questions aq
      JOIN questions q ON q.id = aq.question_id
      WHERE aq.attempt_id = ?
      ORDER BY aq.question_order ASC
    `;

    db.all(attemptQuestionsSQL, [attemptId], (questionsError, attemptQuestions) => {
      if (questionsError) {
        return res.status(500).json({ message: "Failed to load attempt questions." });
      }

      let correctCount = 0;
      const review = attemptQuestions.map((question) => {
        const selectedIndex = Number(answers[String(question.question_id)]);
        const selectedOption = Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex <= 3
          ? ["A", "B", "C", "D"][selectedIndex]
          : null;
        const isCorrect = selectedOption && selectedOption === question.correct_option;
        if (isCorrect) correctCount += 1;

        return {
          ...question,
          selectedOption,
          isCorrect: Boolean(isCorrect)
        };
      });

      const finalScore = Math.round((correctCount / Math.max(1, attemptQuestions.length)) * 100);
      const duration = Number(timeTaken) || 0;

      const updateAttemptSQL = `
        UPDATE quiz_attempts
        SET score = ?, total_questions = ?, time_taken = ?, submitted_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `;

      db.run(updateAttemptSQL, [finalScore, attemptQuestions.length, duration, attemptId], (updateAttemptError) => {
        if (updateAttemptError) {
          return res.status(500).json({ message: "Failed to save quiz attempt." });
        }

        const updateAnswerSQL = `
          UPDATE attempt_questions
          SET selected_option = ?, is_correct = ?
          WHERE id = ?
        `;

        const persistAnswers = (index) => {
          if (index >= review.length) {
            return res.json({
              score: finalScore,
              totalQuestions: attemptQuestions.length,
              review: review.map((item) => ({
                questionId: String(item.question_id),
                text: item.question_text,
                options: [item.option_a, item.option_b, item.option_c, item.option_d],
                selectedOption: item.selectedOption,
                correctOption: item.correct_option,
                isCorrect: item.isCorrect
              })),
              result: {
                user_id: attemptRow.user_id,
                department: attemptRow.department,
                quiz_id: String(quizId),
                quiz_title: attemptRow.title,
                score: finalScore,
                totalQuestions: attemptQuestions.length,
                timeTaken: duration
              }
            });
          }

          const item = review[index];
          return db.run(
            updateAnswerSQL,
            [item.selectedOption, item.isCorrect ? 1 : 0, item.attempt_question_id],
            (persistError) => {
              if (persistError) {
                return res.status(500).json({ message: "Failed to save submitted answers." });
              }
              return persistAnswers(index + 1);
            }
          );
        };

        return persistAnswers(0);
      });
    });
  });
});

router.delete("/:quizId", (req, res) => {
  const { quizId } = req.params;

  db.run("DELETE FROM quizzes WHERE id = ?", [quizId], function onDelete(error) {
    if (error) {
      return res.status(500).json({ message: "Failed to delete quiz." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    return res.status(204).send();
  });
});

module.exports = router;
