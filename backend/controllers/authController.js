const db = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
  const { email, password, role } = req.body;
  const userRole = role || 'Student'; 

  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    db.query("INSERT INTO users (email, password, role) VALUES (?, ?, ?)", 
      [email, hashedPassword, userRole], 
      (err) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: "Email already exists" });
          return res.status(500).json(err);
        }
        res.json({ message: `Registration successful as ${userRole}!` });
      }
    );
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.login = (req, res) => {
  const { email, password } = req.body;
  db.query("SELECT * FROM users WHERE email=?", [email], async (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.length === 0) return res.status(401).json({ message: "Invalid email or password" });

      const user = result[0];
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

      const token = jwt.sign({ email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
      res.json({ token, email: user.email, role: user.role });
    }
  );
};