const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { getStudents, addStudent, updateStudent, deleteStudent, getStudentCourses, enrollStudent } = require('../controllers/studentController');

router.get('/students', verifyToken, getStudents);
router.post('/students', verifyToken, authorizeRoles('Admin', 'Teacher'), addStudent);
router.patch('/students/:id', verifyToken, authorizeRoles('Admin', 'Teacher'), updateStudent);
router.delete('/students/:id', verifyToken, authorizeRoles('Admin'), deleteStudent);

router.get('/students/:id/courses', verifyToken, getStudentCourses);
router.post('/enrollments', verifyToken, authorizeRoles('Admin', 'Teacher'), enrollStudent);

module.exports = router;