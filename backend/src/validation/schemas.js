const Joi = require("joi");

const objectId = Joi.string().pattern(/^[0-9a-fA-F]{24}$/);

const authRegisterSchema = Joi.object({
  role: Joi.string().valid("admin", "teacher", "parent").required(),
  email: Joi.string().email().optional(),
  phone: Joi.string().min(7).optional(),
  password: Joi.string().min(6).required(),
  centerId: objectId.required()
}).or("email", "phone");

const authLoginSchema = Joi.object({
  email: Joi.string().email().optional(),
  phone: Joi.string().min(7).optional(),
  password: Joi.string().min(6).required()
}).or("email", "phone");

const teacherCreateSchema = Joi.object({
  fullName: Joi.string().min(2).required(),
  subjects: Joi.array().items(Joi.string().min(2)).default([]),
  groups: Joi.array().items(objectId).default([]),
  active: Joi.boolean().default(true),
  userId: objectId.optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().min(7).optional(),
  password: Joi.string().min(6).optional()
});

const teacherUpdateSchema = Joi.object({
  fullName: Joi.string().min(2).optional(),
  subjects: Joi.array().items(Joi.string().min(2)).optional(),
  groups: Joi.array().items(objectId).optional(),
  active: Joi.boolean().optional(),
  userId: objectId.optional()
});

const studentCreateSchema = Joi.object({
  firstName: Joi.string().min(2).required(),
  lastName: Joi.string().min(2).required(),
  fatherName: Joi.string().min(2).required(),
  age: Joi.number().integer().min(3).max(100).required(),
  studentPhone: Joi.string().min(7).optional(),
  parentPhone: Joi.string().min(7).required(),
  groupId: objectId.optional()
});

const studentUpdateSchema = Joi.object({
  firstName: Joi.string().min(2).optional(),
  lastName: Joi.string().min(2).optional(),
  fatherName: Joi.string().min(2).optional(),
  age: Joi.number().integer().min(3).max(100).optional(),
  studentPhone: Joi.string().min(7).optional(),
  parentPhone: Joi.string().min(7).optional(),
  groupId: objectId.optional()
});

const groupCreateSchema = Joi.object({
  name: Joi.string().min(2).required(),
  subject: Joi.string().min(2).required(),
  teacherId: objectId.optional(),
  schedule: Joi.string().allow("").optional()
});

const groupUpdateSchema = Joi.object({
  name: Joi.string().min(2).optional(),
  subject: Joi.string().min(2).optional(),
  teacherId: objectId.optional(),
  schedule: Joi.string().allow("").optional(),
  students: Joi.array().items(objectId).optional()
});

const groupStudentSchema = Joi.object({
  studentId: objectId.required()
});

const attendanceSchema = Joi.object({
  groupId: objectId.required(),
  date: Joi.date().iso().required(),
  records: Joi.array()
    .items(
      Joi.object({
        studentId: objectId.required(),
        status: Joi.string().valid("present", "absent").required()
      })
    )
    .min(1)
    .required()
});

const attendanceUpdateSchema = Joi.object({
  status: Joi.string().valid("present", "absent").required()
});

const homeworkSchema = Joi.object({
  studentId: objectId.required(),
  subjectId: Joi.string().allow("").optional(),
  groupId: objectId.required(),
  completed: Joi.boolean().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().allow("").optional(),
  date: Joi.date().iso().required()
});

const chatMessageSchema = Joi.object({
  studentId: objectId.required(),
  senderRole: Joi.string().valid("teacher", "parent").required(),
  text: Joi.string().min(1).max(1000).required()
});

const homeworkUpdateSchema = Joi.object({
  completed: Joi.boolean().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().allow("").optional()
});

const userUpdateSchema = Joi.object({
  email: Joi.string().email().allow("").optional(),
  phone: Joi.string().min(7).allow("").optional()
});

const userPasswordSchema = Joi.object({
  currentPassword: Joi.string().min(6).required(),
  newPassword: Joi.string().min(6).required()
});

const parentCreateSchema = Joi.object({
  phone: Joi.string().min(7).required(),
  email: Joi.string().email().optional(),
  password: Joi.string().min(6).required(),
  studentIds: Joi.array().items(objectId).min(1).required()
});

module.exports = {
  authRegisterSchema,
  authLoginSchema,
  teacherCreateSchema,
  teacherUpdateSchema,
  studentCreateSchema,
  studentUpdateSchema,
  groupCreateSchema,
  groupUpdateSchema,
  groupStudentSchema,
  attendanceSchema,
  attendanceUpdateSchema,
  homeworkSchema,
  homeworkUpdateSchema,
  chatMessageSchema,
  userUpdateSchema,
  userPasswordSchema,
  parentCreateSchema
};
