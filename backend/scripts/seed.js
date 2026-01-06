const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const Center = require("../src/models/Center");
const User = require("../src/models/User");
const Teacher = require("../src/models/Teacher");
const Group = require("../src/models/Group");
const Parent = require("../src/models/Parent");
const Student = require("../src/models/Student");

dotenv.config();

const connect = async () => {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/eduplatform";
  await mongoose.connect(uri);
};

const seed = async () => {
  const existingCenter = await Center.findOne({ name: "Demo Education Center" });
  if (existingCenter) {
    console.log("Seed data already exists.");
    return;
  }

  const center = await Center.create({
    name: "Demo Education Center",
    active: true
  });

  const adminPassword = await bcrypt.hash("Password123", 10);
  const adminUser = await User.create({
    role: "admin",
    email: "admin@demo.uz",
    passwordHash: adminPassword,
    centerId: center._id
  });

  const teacherPassword = await bcrypt.hash("Password123", 10);
  const teacherUser = await User.create({
    role: "teacher",
    email: "teacher@demo.uz",
    passwordHash: teacherPassword,
    centerId: center._id
  });

  const teacher = await Teacher.create({
    fullName: "Malika Akmal",
    subjects: ["Math", "Algebra"],
    centerId: center._id,
    active: true,
    isActive: true,
    userId: teacherUser._id
  });

  await User.findByIdAndUpdate(teacherUser._id, { teacherId: teacher._id });

  const group = await Group.create({
    name: "G-101",
    subject: "Math",
    teacherId: teacher._id,
    schedule: "Mon, Wed, Fri - 16:00",
    students: [],
    centerId: center._id,
    isActive: true
  });

  await Teacher.findByIdAndUpdate(teacher._id, { $addToSet: { groups: group._id } });

  const parent = await Parent.create({
    phone: "998905554433",
    students: [],
    centerId: center._id,
    isActive: true
  });

  const student = await Student.create({
    firstName: "Azizbek",
    lastName: "Nur",
    fatherName: "Karim",
    age: 13,
    parentPhone: parent.phone,
    parentId: parent._id,
    groupId: group._id,
    centerId: center._id,
    isActive: true
  });

  await Parent.findByIdAndUpdate(parent._id, { $addToSet: { students: student._id } });
  await Group.findByIdAndUpdate(group._id, { $addToSet: { students: student._id } });

  console.log("Seed complete.");
  console.log("Admin: admin@demo.uz / Password123");
  console.log("Teacher: teacher@demo.uz / Password123");
};

connect()
  .then(seed)
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
