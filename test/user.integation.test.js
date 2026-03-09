const request = require("supertest");
const expect = require("chai").expect;

// ดึงไฟล์แอปหลักมาทดสอบ
const app = require("../index");

describe("Integration Tests: API /users", () => {
  // IT-1
  it("IT-1: ควรดึงข้อมูลผู้ใช้ทั้งหมดได้ (Status 200, เป็น Array 3 รายการ, ไม่มี Password)", async () => {
    const res = await request(app).get("/users");

    expect(res.status).to.equal(200);
    expect(res.body.data).to.be.an("array");

    expect(res.body.data.length).to.be.greaterThan(0);
    if (res.body.data.length > 0) {
      expect(res.body.data[0]).to.not.have.property("userPassword");
    }
  });

  // IT-2
  it('IT-2: ควรเพิ่มผู้ใช้ใหม่สำเร็จ (Status 201, message: "Created")', async () => {
    // ใช้อีเมลสุ่มเพื่อไม่ให้ซ้ำตอนรันเทสหลายรอบ
    const randomEmail = `new_user_${Date.now()}@gmail.com`;
    const newUser = {
      userFristName: "userNew",
      userLastName: "Tester",
      userEmail: randomEmail,
      userPassword: "password123",
      userTel: "0801112222",
      dateOfBirth: "2000-01-01",
    };

    const res = await request(app).post("/users").send(newUser);
    expect(res.status).to.equal(201);
    expect(res.body.message).to.equal("Created");
  });

  // IT-3
  it("IT-3: ควรเพิ่มผู้ใช้ล้มเหลวเมื่อ Email ซ้ำ (Status 400 หรือ 409)", async () => {
    const duplicateUser = {
      userFristName: "userDup",
      userLastName: "Tester",
      userEmail: "daranporn@gmail.com", // 🚨 ต้องมีอีเมลนี้อยู่ในฐานข้อมูลของคุณจริงๆ ด้วยนะครับ
      userPassword: "password123",
      userTel: "0801112222",
      dateOfBirth: "2000-01-01",
    };

    const res = await request(app).post("/users").send(duplicateUser);
    expect(res.status).to.be.oneOf([400, 409]);
    expect(res.body.message).to.match(/อีเมล/);
  });

  // IT-4
  it("IT-4: ควรเพิ่มผู้ใช้ล้มเหลวเมื่อส่งข้อมูลไม่ครบ (Status 400)", async () => {
    const incompleteUser = {
      userEmail: "incomplete@gmail.com",
      // จงใจส่งแค่อีเมลเพื่อให้ข้อมูลไม่ครบตามเงื่อนไข
    };

    const res = await request(app).post("/users").send(incompleteUser);
    expect(res.status).to.equal(400);
  });
});
