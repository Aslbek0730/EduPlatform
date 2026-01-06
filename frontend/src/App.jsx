import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AdminLayout, TeacherLayout, ParentLayout } from "./components/layouts/AppLayout.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminStudents from "./pages/admin/Students.jsx";
import AdminTeachers from "./pages/admin/Teachers.jsx";
import AdminGroups from "./pages/admin/Groups.jsx";
import AdminAnalytics from "./pages/admin/Analytics.jsx";
import AdminBilling from "./pages/admin/Billing.jsx";
import AdminSettings from "./pages/admin/Settings.jsx";
import TeacherDashboard from "./pages/teacher/TeacherDashboard.jsx";
import TeacherAttendance from "./pages/teacher/Attendance.jsx";
import TeacherHomework from "./pages/teacher/Homework.jsx";
import TeacherStudent from "./pages/teacher/StudentPerformance.jsx";
import TeacherChat from "./pages/teacher/Chat.jsx";
import TeacherSettings from "./pages/teacher/Settings.jsx";
import ParentDashboard from "./pages/parent/ParentDashboard.jsx";
import ParentPerformance from "./pages/parent/ParentPerformance.jsx";
import ParentNotifications from "./pages/parent/ParentNotifications.jsx";
import ParentChat from "./pages/parent/ParentChat.jsx";
import ParentSettings from "./pages/parent/Settings.jsx";
import Unauthorized from "./pages/system/Unauthorized.jsx";
import NotFound from "./pages/system/NotFound.jsx";

const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="/login" element={<Login />} />
    <Route path="/unauthorized" element={<Unauthorized />} />

    <Route
      path="/admin"
      element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <AdminLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="students" element={<AdminStudents />} />
      <Route path="teachers" element={<AdminTeachers />} />
      <Route path="groups" element={<AdminGroups />} />
      <Route path="analytics" element={<AdminAnalytics />} />
      <Route path="billing" element={<AdminBilling />} />
      <Route path="settings" element={<AdminSettings />} />
    </Route>

    <Route
      path="/teacher"
      element={
        <ProtectedRoute allowedRoles={["teacher"]}>
          <TeacherLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Navigate to="/teacher/dashboard" replace />} />
      <Route path="dashboard" element={<TeacherDashboard />} />
      <Route path="attendance/:groupId?" element={<TeacherAttendance />} />
      <Route path="homework/:groupId?" element={<TeacherHomework />} />
      <Route path="student/:studentId" element={<TeacherStudent />} />
      <Route path="chat/:studentId?" element={<TeacherChat />} />
      <Route path="settings" element={<TeacherSettings />} />
    </Route>

    <Route
      path="/parent"
      element={
        <ProtectedRoute allowedRoles={["parent"]}>
          <ParentLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Navigate to="/parent/dashboard" replace />} />
      <Route path="dashboard" element={<ParentDashboard />} />
      <Route path="performance/:studentId?" element={<ParentPerformance />} />
      <Route path="notifications" element={<ParentNotifications />} />
      <Route path="chat/:studentId?" element={<ParentChat />} />
      <Route path="settings" element={<ParentSettings />} />
    </Route>

    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default App;
