# 🎓 EduManage Pro: Full-Stack Student Management System

A robust, enterprise-level RESTful API and dashboard for managing student records, course enrollments, and administrative duties. Built with Node.js, Express, and MySQL.

## ✨ Features
* **Role-Based Access Control (RBAC):** Distinct permissions for Admins, Teachers, and Students securely managed via JSON Web Tokens (JWT).
* **Many-to-Many Relational Database:** Advanced SQL architecture mapping students to enrolled courses dynamically.
* **Pagination & Search:** Optimized data fetching to handle thousands of records efficiently without lagging the frontend.
* **Secure Authentication:** Passwords hashed via `bcryptjs`.

## 🛠 Tech Stack
* **Backend:** Node.js, Express.js
* **Database:** MySQL
* **Frontend:** HTML5, CSS3, Vanilla JavaScript, Bootstrap 5
* **Security:** JWT, Bcrypt

## 🚀 How to Run Locally
1. Clone the repository: `git clone <your-repo-link>`
2. Navigate to the backend folder: `cd backend`
3. Install dependencies: `npm install`
4. Create a `.env` file in the backend folder and add your MySQL credentials.
5. Run the server: `node app.js`
6. Open the `frontend/login.html` file using VS Code Live Server.
