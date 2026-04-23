const express = require("express");
const db = require("../db/connection");

const router = express.Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const sql = `
    SELECT id, name, email, roll_no, department, role, password
    FROM users
    WHERE email = ?
  `;

  db.get(sql, [email], (error, row) => {
    if (error) return res.status(500).json({ message: "Failed to login." });
    if (!row || row.password !== password) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return res.json({
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        roll_no: row.roll_no,
        department: row.department,
        role: row.role
      }
    });
  });
});

router.post("/signup", (req, res) => {
  const { name, email, password, roll_no, department, role } = req.body;
  if (!name || !email || !password || !roll_no || !department || !role) {
    return res.status(400).json({ message: "All fields are required." });
  }

  const checkSQL = "SELECT id FROM users WHERE email = ?";
  db.get(checkSQL, [email], (checkError, existingUser) => {
    if (checkError) return res.status(500).json({ message: "Failed to create account." });
    if (existingUser) return res.status(409).json({ message: "Email already registered." });

    const userId = `u${Date.now()}`;
    const insertSQL = `
      INSERT INTO users (id, name, email, password, roll_no, department, role)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.run(insertSQL, [userId, name, email, password, roll_no, department, role], (insertError) => {
      if (insertError) return res.status(500).json({ message: "Failed to create account." });
      return res.status(201).json({
        user: { id: userId, name, email, roll_no, department, role }
      });
    });
  });
});

module.exports = router;
