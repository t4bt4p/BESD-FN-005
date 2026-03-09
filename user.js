const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db"); // ไฟล์เชื่อมต่อฐานข้อมูล

const SECRET_KEY = "my_super_secret_key"; // สำหรับ JWT

// 1. ดึงข้อมูล User ทั้งหมด (GET /users)
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT userEmail, userFristName, userLastName, userTel, dateOfBirth FROM User"
    );
    res.status(200).json({ status: "success", data: rows });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// 2. สมัครสมาชิก (POST /users)
router.post("/", async (req, res) => {
  const {
    userFristName,
    userLastName,
    userEmail,
    userPassword,
    userTel,
    dateOfBirth,
  } = req.body;

  // ตรวจสอบข้อมูลไม่ครบ (Status 400)
  if (!userFristName || !userLastName || !userEmail || !userPassword || !userTel || !dateOfBirth) {
    return res.status(400).json({ status: "error", message: "กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง" });
  }

  try {
    // 🚨 เช็คอีเมลซ้ำแบบ Manual เพื่อให้ผ่านข้อ IT-3 แน่นอน 100%
    const [existingUsers] = await db.query("SELECT * FROM User WHERE userEmail = ?", [userEmail]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ status: "error", message: "อีเมลนี้ถูกใช้งานแล้ว" });
    }

    // เข้ารหัสรหัสผ่านและบันทึกลงฐานข้อมูล
    const hashedPassword = await bcrypt.hash(userPassword, 10);
    const sql = `INSERT INTO User (userFristName, userLastName, userEmail, userPassword, userTel, dateOfBirth) VALUES (?, ?, ?, ?, ?, ?)`;

    const [result] = await db.query(sql, [
      userFristName,
      userLastName,
      userEmail,
      hashedPassword,
      userTel,
      dateOfBirth,
    ]);

    // ส่ง Status 201 เมื่อสมัครสมาชิกสำเร็จ
    res.status(201).json({ status: "success", message: "Created", id: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ status: "error", message: "อีเมลนี้ถูกใช้งานแล้ว" });
    }
    res.status(500).json({ status: "error", message: err.message });
  }
});

// 3. เข้าสู่ระบบ (POST /users/login)
router.post("/login", async (req, res) => {
  const { userEmail, userPassword } = req.body;
  try {
    const [users] = await db.query("SELECT * FROM User WHERE userEmail = ?", [userEmail]);

    if (users.length === 0)
      return res.status(401).json({ status: "error", message: "ไม่พบอีเมลนี้" });

    const user = users[0];
    const isMatch = await bcrypt.compare(userPassword, user.userPassword);

    if (!isMatch)
      return res.status(401).json({ status: "error", message: "รหัสผ่านผิด" });

    // สร้าง Token
    const token = jwt.sign({ id: user.userEmail }, SECRET_KEY, { expiresIn: "1h" });

    // เอาข้อมูลคืนกลับไปโดยตัดรหัสผ่านทิ้ง
    const { userPassword: _, ...userData } = user;
    res.json({ status: "success", token: token, user: userData });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

module.exports = router;