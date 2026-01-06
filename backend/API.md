# EduPlatform API Contract

## Base

- Base URL: `/api`
- Auth header: `Authorization: Bearer <JWT>`
- All error responses use:

```json
{
  "success": false,
  "code": "DOMAIN_ERROR_CODE",
  "message": "Human readable explanation"
}
```

## Roles

- `admin`
- `teacher`
- `parent` (reserved for APK)

## Auth

`POST /api/auth/login`

`POST /api/auth/register`

## Profile

- `GET /api/users/me`
- `PUT /api/users/me`
- `PUT /api/users/me/password`

## Center

- `GET /api/centers/me`

## Students

- `GET /api/students` (admin, teacher)
- `POST /api/students` (admin)
- `PUT /api/students/:id` (admin)
- `DELETE /api/students/:id` (admin, archive)

## Teachers

- `GET /api/teachers` (admin)
- `POST /api/teachers` (admin)
- `PUT /api/teachers/:id` (admin)
- `DELETE /api/teachers/:id` (admin, archive)

## Groups

- `GET /api/groups` (admin, teacher)
- `POST /api/groups` (admin)
- `PUT /api/groups/:id` (admin)
- `POST /api/groups/:id/students` (admin)
- `DELETE /api/groups/:id/students` (admin)
- `DELETE /api/groups/:id` (admin, archive)

## Attendance

- `POST /api/attendance` (teacher)
- `PATCH /api/attendance/:id` (teacher, admin)
- `GET /api/attendance/group/:groupId` (admin, teacher)
- `GET /api/attendance/student/:studentId` (admin, teacher)

## Homework

- `POST /api/homework` (teacher)
- `PATCH /api/homework/:id` (teacher, admin)
- `GET /api/homework/group/:groupId` (admin, teacher)
- `GET /api/homework/student/:studentId` (admin, teacher)

## Chats

- `GET /api/chats` (teacher, requires `parentId`, `teacherId`, `studentId`, optional `page`, `limit`)
- `GET /api/chats/list` (teacher, admin)
- `POST /api/chats` (teacher)

## Notifications

- `GET /api/notifications` (teacher, admin)
- `GET /api/notifications/unread-count` (teacher, admin)
- `PATCH /api/notifications/:id/read` (teacher, admin)

## Reports & Billing

- `GET /api/reports/overview` (admin, teacher)
- `GET /api/reports/admin/summary` (admin)
- `GET /api/reports/admin/attendance-by-group` (admin)
- `GET /api/reports/admin/homework-by-group` (admin)
- `GET /api/reports/admin/billing` (admin)
- `GET /api/reports/admin/billing/:year/:month` (admin)
- `GET /api/reports/student/:id/performance` (admin, teacher)

## Common query params

- Pagination: `page`, `limit`
- Date filters: `from`, `to` (ISO date)

## Error codes (non-exhaustive)

- `AUTH_REQUIRED`, `AUTH_INVALID`, `PERMISSION_DENIED`
- `VALIDATION_ERROR`
- `ENTITY_ARCHIVED`
- `ATTENDANCE_DUPLICATE`, `ATTENDANCE_EDIT_WINDOW_EXPIRED`
- `HOMEWORK_DUPLICATE`, `HOMEWORK_EDIT_WINDOW_EXPIRED`, `HOMEWORK_COMMENT_REQUIRED`
- `STUDENT_NOT_FOUND`, `GROUP_NOT_FOUND`, `TEACHER_NOT_FOUND`
