const mysql = require('mysql2');
require('dotenv').config(); // โหลดค่าจากไฟล์ .env

// สร้างการเชื่อมต่อแบบ Pool (ช่วยจัดการการเชื่อมต่อหลายๆ ครั้งได้ดีขึ้น)
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// ทดสอบเชื่อมต่อ
pool.getConnection((err, connection) => {
  if (err) {
    console.error('เกิดข้อผิดพลาดในการเชื่อมต่อ MySQL:', err.message);
    return;
  }
  console.log('เชื่อมต่อ MySQL สำเร็จแล้ว! 🚀');
  connection.release();
});

module.exports = pool.promise(); // ส่งออกไปใช้งานแบบ async/await