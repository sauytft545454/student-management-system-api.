const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const authRoutes = require('./routes/authRoutes');

app.use(cors());
app.use(express.json());

app.use('/', authRoutes);
app.use('/', studentRoutes);

db.connect((err) => {
  if (err) console.log(err);
  else console.log("MySQL Connected ✅");
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server running 🚀");
});