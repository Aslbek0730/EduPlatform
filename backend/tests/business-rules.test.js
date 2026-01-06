const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const jwt = require("jsonwebtoken");

const app = require("../src/app");
const Center = require("../src/models/Center");
const Teacher = require("../src/models/Teacher");
const Student = require("../src/models/Student");
const Group = require("../src/models/Group");
const Parent = require("../src/models/Parent");

let mongo;
let center;
let teacher;
let group;
let student;
let teacherToken;
let adminToken;

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });

test.before(async () => {
  process.env.JWT_SECRET = "test_secret";
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());

  center = await Center.create({ name: "Test Center" });
  teacher = await Teacher.create({
    fullName: "Test Teacher",
    subjects: ["Math"],
    centerId: center._id,
    active: true,
    isActive: true
  });

  group = await Group.create({
    name: "G-1",
    subject: "Math",
    teacherId: teacher._id,
    centerId: center._id,
    isActive: true
  });

  const parent = await Parent.create({
    phone: "998901112233",
    centerId: center._id,
    isActive: true
  });

  student = await Student.create({
    firstName: "Ali",
    lastName: "Karim",
    fatherName: "Olim",
    age: 12,
    parentPhone: parent.phone,
    parentId: parent._id,
    groupId: group._id,
    centerId: center._id,
    isActive: true
  });

  teacherToken = signToken({
    userId: new mongoose.Types.ObjectId(),
    role: "teacher",
    centerId: center._id,
    teacherId: teacher._id
  });
  adminToken = signToken({
    userId: new mongoose.Types.ObjectId(),
    role: "admin",
    centerId: center._id
  });
});

test.after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test("prevents duplicate attendance for same day", async () => {
  const payload = {
    groupId: group._id.toString(),
    date: new Date().toISOString(),
    records: [{ studentId: student._id.toString(), status: "present" }]
  };

  const first = await request(app)
    .post("/api/attendance")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send(payload);
  assert.equal(first.statusCode, 201);

  const second = await request(app)
    .post("/api/attendance")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send(payload);
  assert.equal(second.statusCode, 409);
  assert.equal(second.body.code, "ATTENDANCE_DUPLICATE");
});

test("blocks attendance when student is archived", async () => {
  await Student.updateOne({ _id: student._id }, { isActive: false, archivedAt: new Date() });

  const payload = {
    groupId: group._id.toString(),
    date: new Date().toISOString(),
    records: [{ studentId: student._id.toString(), status: "absent" }]
  };

  const result = await request(app)
    .post("/api/attendance")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send(payload);

  assert.equal(result.statusCode, 409);
  assert.equal(result.body.code, "ENTITY_ARCHIVED");
});

test("prevents duplicate homework report", async () => {
  await Student.updateOne({ _id: student._id }, { isActive: true, archivedAt: null });

  const payload = {
    studentId: student._id.toString(),
    groupId: group._id.toString(),
    completed: true,
    rating: 5,
    comment: "",
    date: new Date().toISOString()
  };

  const first = await request(app)
    .post("/api/homework")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send(payload);
  assert.equal(first.statusCode, 201);

  const second = await request(app)
    .post("/api/homework")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send(payload);
  assert.equal(second.statusCode, 409);
  assert.equal(second.body.code, "HOMEWORK_DUPLICATE");
});

test("blocks teacher from accessing another group attendance list", async () => {
  const otherGroup = await Group.create({
    name: "G-2",
    subject: "Science",
    teacherId: new mongoose.Types.ObjectId(),
    centerId: center._id,
    isActive: true
  });

  const result = await request(app)
    .get(`/api/attendance/group/${otherGroup._id}`)
    .set("Authorization", `Bearer ${teacherToken}`);

  assert.equal(result.statusCode, 403);
  assert.equal(result.body.code, "PERMISSION_DENIED");
});
