const db = require('../config/db');

exports.getStudents = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5; 
  const search = req.query.search || "";
  const offset = (page - 1) * limit;
  const searchQuery = `%${search}%`;

  const countSql = "SELECT COUNT(*) AS total FROM students WHERE name LIKE ? OR email LIKE ?";
  db.query(countSql, [searchQuery, searchQuery], (err, countResult) => {
    if (err) return res.status(500).json(err);
    
    const totalStudents = countResult[0].total;
    const totalPages = Math.ceil(totalStudents / limit);

    const sql = "SELECT * FROM students WHERE name LIKE ? OR email LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?";
    db.query(sql, [searchQuery, searchQuery, limit, offset], (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ data: result, currentPage: page, totalPages: totalPages, totalStudents: totalStudents });
    });
  });
};

exports.addStudent = (req, res) => {
  const { name, age, email, phone } = req.body;
  db.query("INSERT INTO students (name, age, email, phone) VALUES (?, ?, ?, ?)", [name, age, email, phone], (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Added ✅" });
    });
};

exports.updateStudent = (req, res) => {
  const id = req.params.id;
  const { name, age, email, phone } = req.body;
  db.query("UPDATE students SET name=?, age=?, email=?, phone=? WHERE id=?", [name, age, email, phone, id], (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Updated ✅" });
    });
};

exports.deleteStudent = (req, res) => {
  const id = req.params.id;
  db.query("DELETE FROM students WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Deleted ❌" });
  });
};

exports.getStudentCourses = (req, res) => {
  const studentId = req.params.id;
  const sql = `
    SELECT c.course_name, c.credits, e.enrollment_date
    FROM enrollments e
    JOIN courses c ON e.course_id = c.id
    WHERE e.student_id = ?
  `;
  db.query(sql, [studentId], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result); 
  });
};

exports.enrollStudent = (req, res) => {
  const { student_id, course_id } = req.body;
  db.query("INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)", [student_id, course_id], (err) => {
      if (err) {
          if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: "Already enrolled" });
          return res.status(500).json(err);
      }
      res.json({ message: "Enrolled ✅" });
    });
};