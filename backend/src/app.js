const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const teacherRoutes = require("./routes/teachers");
const studentRoutes = require("./routes/students");
const groupRoutes = require("./routes/groups");
const attendanceRoutes = require("./routes/attendance");
const homeworkRoutes = require("./routes/homework");
const reportRoutes = require("./routes/reports");
const chatRoutes = require("./routes/chats");
const notificationRoutes = require("./routes/notifications");
const centerRoutes = require("./routes/centers");
const parentRoutes = require("./routes/parents");
const { swaggerSpec } = require("./swagger");
const swaggerUi = require("swagger-ui-express");

const { notFound, errorHandler } = require("./middleware/error");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));
const isProd = process.env.NODE_ENV === "production";
app.use(morgan(isProd ? "combined" : "dev"));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

if (!isProd) {
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/homework", homeworkRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/centers", centerRoutes);
app.use("/api/parents", parentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
