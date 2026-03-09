const express = require('express');
const cors = require('cors');
const userRouter = require('./user');

const app = express();

app.use(cors());
app.use(express.json());

// ใช้งาน route (กำหนด prefix เป็น /users ตามโจทย์ IT)
app.use('/users', userRouter);

// 🚨 ส่งออกตัวแปร app ให้ตัว Test (Mocha/Supertest) นำไปใช้งานได้
module.exports = app;

// ให้เปิดเซิร์ฟเวอร์ฟังพอร์ต 3000 เฉพาะตอนที่เรารันแอปปกติ (node index.js) เท่านั้น
if (require.main === module) {
    app.listen(3000, () => {
        console.log('Server is running on http://localhost:3000');
    });
}