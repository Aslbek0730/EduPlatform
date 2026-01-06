const swaggerJsdoc = require("swagger-jsdoc");

const errorExample = (code, message) => ({
  success: false,
  code,
  message
});

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Education Platform API",
    version: "1.0.0",
    description:
      "API for education center admins and teachers. All endpoints are center-scoped and require JWT auth unless noted."
  },
  servers: [{ url: "/api" }],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          code: { type: "string", example: "VALIDATION_ERROR" },
          message: { type: "string", example: "Human readable explanation" }
        }
      },
      AuthLogin: {
        type: "object",
        required: ["password"],
        properties: {
          email: { type: "string", format: "email", example: "admin@demo.uz" },
          phone: { type: "string", example: "998901112233" },
          password: { type: "string", minLength: 6, example: "Password123" }
        }
      },
      AuthResponse: {
        type: "object",
        properties: {
          token: { type: "string" },
          user: {
            type: "object",
            properties: {
              _id: { type: "string" },
              role: { type: "string", example: "admin" },
              email: { type: "string", example: "admin@demo.uz" },
              phone: { type: "string", example: "998901112233" },
              centerId: { type: "string" },
              teacherId: { type: "string" },
              parentId: { type: "string" }
            }
          }
        }
      },
      UserUpdate: {
        type: "object",
        properties: {
          email: { type: "string", format: "email", example: "admin@demo.uz" },
          phone: { type: "string", example: "998901112233" }
        }
      },
      PasswordUpdate: {
        type: "object",
        required: ["currentPassword", "newPassword"],
        properties: {
          currentPassword: { type: "string", minLength: 6 },
          newPassword: { type: "string", minLength: 6 }
        }
      },
      StudentCreate: {
        type: "object",
        required: ["firstName", "lastName", "fatherName", "age", "parentPhone"],
        properties: {
          firstName: { type: "string", minLength: 2 },
          lastName: { type: "string", minLength: 2 },
          fatherName: { type: "string", minLength: 2 },
          age: { type: "integer", minimum: 3, maximum: 100 },
          studentPhone: { type: "string" },
          parentPhone: { type: "string", minLength: 7 },
          groupId: { type: "string" }
        }
      },
      StudentUpdate: {
        type: "object",
        properties: {
          firstName: { type: "string", minLength: 2 },
          lastName: { type: "string", minLength: 2 },
          fatherName: { type: "string", minLength: 2 },
          age: { type: "integer", minimum: 3, maximum: 100 },
          studentPhone: { type: "string" },
          parentPhone: { type: "string", minLength: 7 },
          groupId: { type: "string" }
        }
      },
      TeacherCreate: {
        type: "object",
        required: ["fullName"],
        properties: {
          fullName: { type: "string", minLength: 2 },
          subjects: { type: "array", items: { type: "string" } },
          groups: { type: "array", items: { type: "string" } },
          active: { type: "boolean" },
          email: { type: "string", format: "email" },
          phone: { type: "string" },
          password: { type: "string", minLength: 6 }
        }
      },
      TeacherUpdate: {
        type: "object",
        properties: {
          fullName: { type: "string", minLength: 2 },
          subjects: { type: "array", items: { type: "string" } },
          groups: { type: "array", items: { type: "string" } },
          active: { type: "boolean" }
        }
      },
      GroupCreate: {
        type: "object",
        required: ["name", "subject"],
        properties: {
          name: { type: "string", minLength: 2 },
          subject: { type: "string", minLength: 2 },
          teacherId: { type: "string" },
          schedule: { type: "string" }
        }
      },
      GroupUpdate: {
        type: "object",
        properties: {
          name: { type: "string", minLength: 2 },
          subject: { type: "string", minLength: 2 },
          teacherId: { type: "string" },
          schedule: { type: "string" },
          students: { type: "array", items: { type: "string" } }
        }
      },
      GroupStudent: {
        type: "object",
        required: ["studentId"],
        properties: {
          studentId: { type: "string" }
        }
      },
      AttendanceCreate: {
        type: "object",
        required: ["groupId", "date", "records"],
        properties: {
          groupId: { type: "string" },
          date: { type: "string", format: "date-time" },
          records: {
            type: "array",
            items: {
              type: "object",
              required: ["studentId", "status"],
              properties: {
                studentId: { type: "string" },
                status: { type: "string", enum: ["present", "absent"] }
              }
            }
          }
        }
      },
      AttendanceUpdate: {
        type: "object",
        required: ["status"],
        properties: {
          status: { type: "string", enum: ["present", "absent"] }
        }
      },
      HomeworkCreate: {
        type: "object",
        required: ["studentId", "groupId", "completed", "rating", "date"],
        properties: {
          studentId: { type: "string" },
          subjectId: { type: "string" },
          groupId: { type: "string" },
          completed: { type: "boolean" },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          comment: { type: "string" },
          date: { type: "string", format: "date-time" }
        }
      },
      HomeworkUpdate: {
        type: "object",
        required: ["completed", "rating"],
        properties: {
          completed: { type: "boolean" },
          rating: { type: "integer", minimum: 1, maximum: 5 },
          comment: { type: "string" }
        }
      },
      ChatMessage: {
        type: "object",
        required: ["parentId", "teacherId", "studentId", "senderRole", "text"],
        properties: {
          parentId: { type: "string" },
          teacherId: { type: "string" },
          studentId: { type: "string" },
          senderRole: { type: "string", enum: ["teacher", "parent"] },
          text: { type: "string", minLength: 1, maxLength: 1000 }
        }
      },
      ParentCreate: {
        type: "object",
        required: ["phone", "password", "studentIds"],
        properties: {
          phone: { type: "string", minLength: 7 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 6 },
          studentIds: { type: "array", items: { type: "string" }, minItems: 1 }
        }
      }
    }
  },
  tags: [
    { name: "Auth" },
    { name: "Users" },
    { name: "Students" },
    { name: "Teachers" },
    { name: "Groups" },
    { name: "Attendance" },
    { name: "Homework" },
    { name: "Reports" },
    { name: "Chat" },
    { name: "Notifications" },
    { name: "Parents" }
  ],
  paths: {
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login",
        description: "Role: admin/teacher/parent",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AuthLogin" }
            }
          }
        },
        responses: {
          200: {
            description: "Login success",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AuthResponse" },
                example: {
                  token: "jwt.token.here",
                  user: { role: "admin", email: "admin@demo.uz" }
                }
              }
            }
          },
          401: {
            description: "Invalid credentials",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: errorExample("AUTH_INVALID", "Invalid credentials")
              }
            }
          }
        }
      }
    },
    "/users/me": {
      get: {
        tags: ["Users"],
        summary: "Get current user",
        security: [{ BearerAuth: [] }],
        responses: {
          200: {
            description: "User profile",
            content: {
              "application/json": {
                example: { email: "admin@demo.uz", phone: "998901112233" }
              }
            }
          },
          401: {
            description: "Unauthorized",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: errorExample("AUTH_REQUIRED", "Missing token")
              }
            }
          }
        }
      },
      put: {
        tags: ["Users"],
        summary: "Update current user",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/UserUpdate" } }
          }
        },
        responses: {
          200: { description: "Updated user", content: { "application/json": { example: { email: "admin@demo.uz" } } } },
          400: { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: errorExample("VALIDATION_ERROR", "Invalid payload") } } }
        }
      }
    },
    "/users/me/password": {
      put: {
        tags: ["Users"],
        summary: "Change password",
        description: "Role: admin/teacher",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/PasswordUpdate" } }
          }
        },
        responses: {
          200: { description: "Password updated", content: { "application/json": { example: { message: "Password updated" } } } },
          400: { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: errorExample("INVALID_PASSWORD", "Invalid password") } } }
        }
      }
    },
    "/students": {
      get: {
        tags: ["Students"],
        summary: "List students",
        description: "Role: admin/teacher/parent",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "includeArchived", in: "query", schema: { type: "string", enum: ["true", "false"] } }
        ],
        responses: {
          200: { description: "List of students", content: { "application/json": { example: [] } } },
          401: { description: "Unauthorized", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: errorExample("AUTH_REQUIRED", "Missing token") } } }
        }
      },
      post: {
        tags: ["Students"],
        summary: "Create student",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/StudentCreate" } } }
        },
        responses: {
          201: { description: "Created student", content: { "application/json": { example: { firstName: "Aziz", lastName: "Nur" } } } },
          409: { description: "Duplicate or archived entity", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: errorExample("ENTITY_ARCHIVED", "Parent is archived") } } }
        }
      }
    },
    "/students/{id}": {
      put: {
        tags: ["Students"],
        summary: "Update student",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/StudentUpdate" } } } },
        responses: {
          200: { description: "Updated student", content: { "application/json": { example: { firstName: "Aziz" } } } },
          404: { description: "Student not found", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: errorExample("STUDENT_NOT_FOUND", "Student not found") } } }
        }
      },
      delete: {
        tags: ["Students"],
        summary: "Archive student",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Archived", content: { "application/json": { example: { message: "Archived" } } } },
          409: { description: "Already archived", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: errorExample("ENTITY_ARCHIVED", "Student is already archived") } } }
        }
      }
    },
    "/teachers": {
      get: {
        tags: ["Teachers"],
        summary: "List teachers",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "includeArchived", in: "query", schema: { type: "string", enum: ["true", "false"] } }],
        responses: { 200: { description: "List of teachers", content: { "application/json": { example: [] } } } }
      },
      post: {
        tags: ["Teachers"],
        summary: "Create teacher",
        description: "Role: admin. Provide email/phone/password to create login credentials.",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/TeacherCreate" } } } },
        responses: {
          201: { description: "Created teacher", content: { "application/json": { example: { fullName: "Malika Akmal" } } } },
          409: { description: "User exists", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: errorExample("USER_EXISTS", "User already exists") } } }
        }
      }
    },
    "/teachers/{id}": {
      put: {
        tags: ["Teachers"],
        summary: "Update teacher",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/TeacherUpdate" } } } },
        responses: { 200: { description: "Updated teacher", content: { "application/json": { example: { fullName: "Malika Akmal" } } } } }
      },
      delete: {
        tags: ["Teachers"],
        summary: "Archive teacher",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Archived", content: { "application/json": { example: { message: "Archived" } } } } }
      }
    },
    "/groups": {
      get: {
        tags: ["Groups"],
        summary: "List groups",
        description: "Role: admin/teacher/parent",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "includeArchived", in: "query", schema: { type: "string", enum: ["true", "false"] } }],
        responses: { 200: { description: "List of groups", content: { "application/json": { example: [] } } } }
      },
      post: {
        tags: ["Groups"],
        summary: "Create group",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/GroupCreate" } } } },
        responses: { 201: { description: "Created group", content: { "application/json": { example: { name: "G-101" } } } } }
      }
    },
    "/groups/{id}": {
      put: {
        tags: ["Groups"],
        summary: "Update group",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/GroupUpdate" } } } },
        responses: { 200: { description: "Updated group", content: { "application/json": { example: { name: "G-101" } } } } }
      },
      delete: {
        tags: ["Groups"],
        summary: "Archive group",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Archived", content: { "application/json": { example: { message: "Archived" } } } } }
      }
    },
    "/groups/{id}/students": {
      post: {
        tags: ["Groups"],
        summary: "Add student to group",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/GroupStudent" } } } },
        responses: { 200: { description: "Student added", content: { "application/json": { example: { message: "Added" } } } } }
      },
      delete: {
        tags: ["Groups"],
        summary: "Remove student from group",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/GroupStudent" } } } },
        responses: { 200: { description: "Student removed", content: { "application/json": { example: { message: "Removed" } } } } }
      }
    },
    "/attendance": {
      post: {
        tags: ["Attendance"],
        summary: "Create attendance",
        description: "Role: teacher",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AttendanceCreate" } } } },
        responses: {
          201: {
            description: "Attendance recorded",
            content: { "application/json": { example: [{ studentId: "id", status: "present" }] } }
          }
        }
      }
    },
    "/attendance/group/{groupId}": {
      get: {
        tags: ["Attendance"],
        summary: "List attendance by group",
        description: "Role: admin/teacher",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "groupId", in: "path", required: true, schema: { type: "string" } },
          { name: "from", in: "query", schema: { type: "string", format: "date" } },
          { name: "to", in: "query", schema: { type: "string", format: "date" } },
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "includeArchived", in: "query", schema: { type: "string", enum: ["true", "false"] } }
        ],
        responses: { 200: { description: "Attendance list", content: { "application/json": { example: { page: 1, limit: 50, items: [] } } } } }
      }
    },
    "/attendance/student/{studentId}": {
      get: {
        tags: ["Attendance"],
        summary: "List attendance by student",
        description: "Role: admin/teacher/parent",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "studentId", in: "path", required: true, schema: { type: "string" } },
          { name: "from", in: "query", schema: { type: "string", format: "date" } },
          { name: "to", in: "query", schema: { type: "string", format: "date" } },
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "includeArchived", in: "query", schema: { type: "string", enum: ["true", "false"] } }
        ],
        responses: { 200: { description: "Attendance history", content: { "application/json": { example: { page: 1, limit: 50, items: [] } } } } }
      }
    },
    "/attendance/{id}": {
      patch: {
        tags: ["Attendance"],
        summary: "Update attendance",
        description: "Role: teacher/admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/AttendanceUpdate" } } } },
        responses: { 200: { description: "Updated attendance", content: { "application/json": { example: { status: "present" } } } } }
      }
    },
    "/homework": {
      post: {
        tags: ["Homework"],
        summary: "Submit homework report",
        description: "Role: teacher",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/HomeworkCreate" } } } },
        responses: { 201: { description: "Homework recorded", content: { "application/json": { example: { completed: true, rating: 5 } } } } }
      }
    },
    "/homework/group/{groupId}": {
      get: {
        tags: ["Homework"],
        summary: "List homework by group",
        description: "Role: admin/teacher",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "groupId", in: "path", required: true, schema: { type: "string" } },
          { name: "from", in: "query", schema: { type: "string", format: "date" } },
          { name: "to", in: "query", schema: { type: "string", format: "date" } },
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "includeArchived", in: "query", schema: { type: "string", enum: ["true", "false"] } }
        ],
        responses: { 200: { description: "Homework list", content: { "application/json": { example: { page: 1, limit: 50, items: [] } } } } }
      }
    },
    "/homework/student/{studentId}": {
      get: {
        tags: ["Homework"],
        summary: "List homework by student",
        description: "Role: admin/teacher/parent",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "studentId", in: "path", required: true, schema: { type: "string" } },
          { name: "from", in: "query", schema: { type: "string", format: "date" } },
          { name: "to", in: "query", schema: { type: "string", format: "date" } },
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "includeArchived", in: "query", schema: { type: "string", enum: ["true", "false"] } }
        ],
        responses: { 200: { description: "Homework history", content: { "application/json": { example: { page: 1, limit: 50, items: [] } } } } }
      }
    },
    "/homework/{id}": {
      patch: {
        tags: ["Homework"],
        summary: "Update homework report",
        description: "Role: teacher/admin",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/HomeworkUpdate" } } } },
        responses: { 200: { description: "Updated homework", content: { "application/json": { example: { rating: 4 } } } } }
      }
    },
    "/reports/overview": {
      get: {
        tags: ["Reports"],
        summary: "Overview counts",
        description: "Role: admin/teacher",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Overview", content: { "application/json": { example: { attendanceCount: 0, homeworkCount: 0 } } } } }
      }
    },
    "/reports/admin/summary": {
      get: {
        tags: ["Reports"],
        summary: "Admin summary",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Summary", content: { "application/json": { example: { activeStudents: 0, activeGroups: 0, activeTeachers: 0 } } } } }
      }
    },
    "/reports/admin/attendance-by-group": {
      get: {
        tags: ["Reports"],
        summary: "Attendance by group",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Attendance by group", content: { "application/json": { example: [{ groupId: "id", attendanceRate: 0 }] } } } }
      }
    },
    "/reports/admin/homework-by-group": {
      get: {
        tags: ["Reports"],
        summary: "Homework by group",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Homework by group", content: { "application/json": { example: [{ groupId: "id", completionRate: 0 }] } } } }
      }
    },
    "/reports/admin/billing": {
      get: {
        tags: ["Reports"],
        summary: "Billing summary",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Billing summary", content: { "application/json": { example: { activeStudents: 0, monthlyFeePerStudent: 15000, estimatedMonthlyBilling: 0 } } } } }
      }
    },
    "/reports/admin/billing/{year}/{month}": {
      get: {
        tags: ["Reports"],
        summary: "Billing snapshot",
        description: "Role: admin",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "year", in: "path", required: true, schema: { type: "integer" } },
          { name: "month", in: "path", required: true, schema: { type: "integer" } }
        ],
        responses: { 200: { description: "Billing snapshot", content: { "application/json": { example: { year: 2025, month: 1, amountDue: 0 } } } } }
      }
    },
    "/reports/student/{id}/performance": {
      get: {
        tags: ["Reports"],
        summary: "Student performance",
        description: "Role: admin/teacher/parent",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Student performance", content: { "application/json": { example: { attendanceRate: 0, homeworkCompletionRate: 0, averageRating: 0, trend: "stable" } } } } }
      }
    },
    "/chats": {
      get: {
        tags: ["Chat"],
        summary: "Get chat",
        description: "Role: teacher/parent",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "parentId", in: "query", required: true, schema: { type: "string" } },
          { name: "teacherId", in: "query", required: true, schema: { type: "string" } },
          { name: "studentId", in: "query", required: true, schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } }
        ],
        responses: { 200: { description: "Chat", content: { "application/json": { example: { messages: [] } } } } }
      },
      post: {
        tags: ["Chat"],
        summary: "Send message",
        description: "Role: teacher/parent",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ChatMessage" } } } },
        responses: { 201: { description: "Message sent", content: { "application/json": { example: { messages: [] } } } } }
      }
    },
    "/chats/list": {
      get: {
        tags: ["Chat"],
        summary: "List chats",
        description: "Role: teacher/admin/parent",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "teacherId", in: "query", schema: { type: "string" } }
        ],
        responses: { 200: { description: "Chat list", content: { "application/json": { example: { page: 1, limit: 20, items: [] } } } } }
      }
    },
    "/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "List notifications",
        description: "Role: admin/teacher/parent",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Notifications list", content: { "application/json": { example: [] } } } }
      }
    },
    "/notifications/unread-count": {
      get: {
        tags: ["Notifications"],
        summary: "Unread count",
        description: "Role: admin/teacher/parent",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Unread count", content: { "application/json": { example: { unread: 0 } } } } }
      }
    },
    "/notifications/{id}/read": {
      patch: {
        tags: ["Notifications"],
        summary: "Mark notification read",
        description: "Role: admin/teacher/parent",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Updated notification", content: { "application/json": { example: { read: true } } } } }
      }
    },
    "/parents": {
      post: {
        tags: ["Parents"],
        summary: "Create parent user",
        description: "Role: admin. Creates parent login and links to students.",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ParentCreate" } } } },
        responses: {
          201: { description: "Created parent user", content: { "application/json": { example: { parentId: "id", userId: "id" } } } },
          409: { description: "User exists", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" }, example: errorExample("USER_EXISTS", "User already exists") } } }
        }
      }
    }
  }
};

const swaggerSpec = swaggerJsdoc({
  swaggerDefinition,
  apis: []
});

module.exports = { swaggerSpec };
