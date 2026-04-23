const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const db = require("./connection");

const dataDir = path.join(__dirname, "../../data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const createTablesSQL = `
CREATE TABLE IF NOT EXISTS quizzes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  department TEXT NOT NULL DEFAULT 'IT',
  time_limit INTEGER NOT NULL DEFAULT 15,
  created_by TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  question_count INTEGER NOT NULL DEFAULT 10,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quiz_id INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option TEXT NOT NULL CHECK(correct_option IN ('A', 'B', 'C', 'D')),
  FOREIGN KEY (quiz_id) REFERENCES quizzes (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  roll_no TEXT NOT NULL,
  department TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('student', 'faculty')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quiz_id INTEGER NOT NULL,
  user_id TEXT NOT NULL,
  score INTEGER,
  total_questions INTEGER,
  time_taken INTEGER,
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  submitted_at DATETIME,
  FOREIGN KEY (quiz_id) REFERENCES quizzes (id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS attempt_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id INTEGER NOT NULL,
  question_id INTEGER NOT NULL,
  question_order INTEGER NOT NULL,
  selected_option TEXT,
  is_correct INTEGER,
  FOREIGN KEY (attempt_id) REFERENCES quiz_attempts (id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions (id) ON DELETE CASCADE
);
`;

const ensureColumn = (tableName, columnName, alterSQL, callback) => {
  db.all(`PRAGMA table_info(${tableName})`, [], (pragmaError, columns) => {
    if (pragmaError) {
      callback(pragmaError);
      return;
    }

    const exists = columns.some((column) => column.name === columnName);
    if (exists) {
      callback(null);
      return;
    }

    db.run(alterSQL, callback);
  });
};

const seedQuizSQL = `
INSERT INTO quizzes (title, description, department, time_limit, created_by, is_active, question_count)
SELECT 'Sample Quiz', 'Default seed quiz created for initial testing.', 'IT', 10, 'system', 1, 1
WHERE NOT EXISTS (SELECT 1 FROM quizzes);
`;

const seedQuestionsSQL = `
INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option)
SELECT q.id, 'What does API stand for?', 'Application Programming Interface', 'Advanced Program Integration', 'Applied Process Interface', 'Automated Program Input', 'A'
FROM quizzes q
WHERE q.title = 'Sample Quiz'
  AND NOT EXISTS (SELECT 1 FROM questions);
`;

const seedUsersSQL = `
INSERT INTO users (id, name, email, password, roll_no, department, role)
SELECT 'u1', 'Ahmad Khan', 'ahmad@ptut.edu.pk', 'pass123', 'PTUT-2024-001', 'IT', 'student'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'ahmad@ptut.edu.pk');

INSERT INTO users (id, name, email, password, roll_no, department, role)
SELECT 'u9', 'Dr. Imran Shah', 'imran@ptut.edu.pk', 'pass123', 'FAC-001', 'IT', 'faculty'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'imran@ptut.edu.pk');
`;

db.serialize(() => {
  db.exec(createTablesSQL, (error) => {
    if (error) {
      console.error("Failed to create tables:", error.message);
      process.exit(1);
    }

    ensureColumn("quizzes", "department", "ALTER TABLE quizzes ADD COLUMN department TEXT NOT NULL DEFAULT 'IT'", (departmentError) => {
      if (departmentError) {
        console.error("Failed to migrate department column:", departmentError.message);
        process.exit(1);
      }

      ensureColumn("quizzes", "time_limit", "ALTER TABLE quizzes ADD COLUMN time_limit INTEGER NOT NULL DEFAULT 15", (timeLimitError) => {
        if (timeLimitError) {
          console.error("Failed to migrate time_limit column:", timeLimitError.message);
          process.exit(1);
        }

        ensureColumn("quizzes", "created_by", "ALTER TABLE quizzes ADD COLUMN created_by TEXT", (createdByError) => {
          if (createdByError) {
            console.error("Failed to migrate created_by column:", createdByError.message);
            process.exit(1);
          }

          ensureColumn("quizzes", "is_active", "ALTER TABLE quizzes ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1", (isActiveError) => {
            if (isActiveError) {
              console.error("Failed to migrate is_active column:", isActiveError.message);
              process.exit(1);
            }

            ensureColumn("quizzes", "question_count", "ALTER TABLE quizzes ADD COLUMN question_count INTEGER NOT NULL DEFAULT 10", (questionCountError) => {
              if (questionCountError) {
                console.error("Failed to migrate question_count column:", questionCountError.message);
                process.exit(1);
              }

              db.run(seedQuizSQL, (seedQuizError) => {
              if (seedQuizError) {
                console.error("Failed to seed quiz:", seedQuizError.message);
                process.exit(1);
              }

              db.run(seedQuestionsSQL, (seedQuestionError) => {
                if (seedQuestionError) {
                  console.error("Failed to seed questions:", seedQuestionError.message);
                  process.exit(1);
                }

                db.exec(seedUsersSQL, (seedUsersError) => {
                  if (seedUsersError) {
                    console.error("Failed to seed users:", seedUsersError.message);
                    process.exit(1);
                  }

                  console.log("Database initialized successfully.");
                  db.close();
                });
              });
            });
            });
          });
        });
      });
    });
  });
});
