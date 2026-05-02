const BASE_URL = "http://127.0.0.1:3000";

if (!localStorage.getItem("token")) {
  window.location.href = "login.html";
}
const token = localStorage.getItem("token");
const userRole = localStorage.getItem("role"); 

let currentPage = 1;
const limitPerPage = 5;
let searchQuery = "";

function applyRBAC() {
    document.getElementById("userRoleBadge").innerText = `Role: ${userRole}`;
    if (userRole === "Student") {
        document.getElementById("addStudentSection").style.display = "none";
        document.getElementById("tableSection").className = "col-md-12"; 
    }
}

async function getStudents() {
  const res = await fetch(`${BASE_URL}/students?page=${currentPage}&limit=${limitPerPage}&search=${searchQuery}`, {
    headers: { Authorization: token }
  });

  if (res.status === 403 || res.status === 401) return logout();

  const responseData = await res.json();
  const students = responseData.data;
  const totalPages = responseData.totalPages;
  const totalStudents = responseData.totalStudents;

  const table = document.getElementById("tableBody");
  table.innerHTML = "";

  if (students.length === 0) {
      table.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No students found.</td></tr>`;
  } else {
      students.forEach(s => {
        // 🔥 NEW: Added the "+ Enroll" button right next to Courses
        let actionButtons = `
          <button class="btn btn-sm btn-info me-1" onclick="viewCourses(${s.id}, '${s.name}')">Courses</button>
          <button class="btn btn-sm btn-success me-1" onclick="enrollStudentPrompt(${s.id})">+ Enroll</button>
        `;
        
        if (userRole === "Admin") {
            actionButtons += `
              <button class="btn btn-sm btn-warning me-1" onclick="openEditModal(${s.id}, '${s.name}', ${s.age}, '${s.email}', '${s.phone}')">Edit</button>
              <button class="btn btn-sm btn-danger" onclick="deleteStudent(${s.id})">Delete</button>
            `;
        } else if (userRole === "Teacher") {
            actionButtons += `
              <button class="btn btn-sm btn-warning me-1" onclick="openEditModal(${s.id}, '${s.name}', ${s.age}, '${s.email}', '${s.phone}')">Edit</button>
            `;
        }

        table.innerHTML += `
          <tr>
            <td><strong>#${s.id}</strong></td>
            <td>${s.name}</td>
            <td>${s.email}</td>
            <td>${s.phone}</td>
            <td>${actionButtons}</td>
          </tr>
        `;
      });
  }

  document.getElementById("studentCount").innerText = `Total Students: ${totalStudents}`;
  renderPagination(totalPages);
}

async function viewCourses(studentId, studentName) {
  const res = await fetch(`${BASE_URL}/students/${studentId}/courses`, {
    headers: { Authorization: token }
  });
  
  const courses = await res.json();
  let html = `<ul class="course-list">`;
  
  if(courses.length === 0) {
      html += `<li>No courses enrolled yet.</li>`;
  } else {
      courses.forEach(c => {
          html += `<li><strong>${c.course_name}</strong> (${c.credits} Credits)</li>`;
      });
  }
  html += `</ul>`;

  Swal.fire({
      title: `${studentName}'s Courses`,
      html: html,
      icon: 'info'
  });
}

function searchStudents() {
    searchQuery = document.getElementById("searchInput").value.trim();
    currentPage = 1;
    getStudents();
}

function renderPagination(totalPages) {
    const pagination = document.getElementById("paginationControls");
    pagination.innerHTML = "";
    if (totalPages <= 1) return; 

    pagination.innerHTML += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <button class="page-link" onclick="changePage(${currentPage - 1})">Prev</button>
        </li>
    `;

    for (let i = 1; i <= totalPages; i++) {
        pagination.innerHTML += `
            <li class="page-item ${currentPage === i ? 'active' : ''}">
                <button class="page-link" onclick="changePage(${i})">${i}</button>
            </li>
        `;
    }

    pagination.innerHTML += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <button class="page-link" onclick="changePage(${currentPage + 1})">Next</button>
        </li>
    `;
}

function changePage(newPage) {
    currentPage = newPage;
    getStudents();
}

async function addStudent() {
  const name = document.getElementById("name").value.trim();
  const age = document.getElementById("age").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();

  if (!name || !age || !email || !phone) return Swal.fire('Missing Details', 'Fill all fields.', 'warning');

  const res = await fetch(`${BASE_URL}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: token },
    body: JSON.stringify({ name, age, email, phone })
  });

  if (res.status === 403) return Swal.fire('Access Denied', 'You do not have permission to add students.', 'error');

  document.getElementById("name").value = "";
  document.getElementById("age").value = "";
  document.getElementById("email").value = "";
  document.getElementById("phone").value = "";

  Swal.fire('Added!', 'Student added successfully.', 'success');
  currentPage = 1;
  getStudents();
}

function openEditModal(id, name, age, email, phone) {
  document.getElementById("edit-id").value = id;
  document.getElementById("edit-name").value = name;
  document.getElementById("edit-age").value = age;
  document.getElementById("edit-email").value = email;
  document.getElementById("edit-phone").value = phone;
  const editModal = new bootstrap.Modal(document.getElementById('editModal'));
  editModal.show();
}

async function updateStudent() {
  const id = document.getElementById("edit-id").value;
  const name = document.getElementById("edit-name").value.trim();
  const age = document.getElementById("edit-age").value.trim();
  const email = document.getElementById("edit-email").value.trim();
  const phone = document.getElementById("edit-phone").value.trim();

  if (!name || !age || !email || !phone) return Swal.fire('Missing', 'Fill all fields.', 'warning');

  const res = await fetch(`${BASE_URL}/students/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: token },
    body: JSON.stringify({ name, age, email, phone })
  });

  if (res.status === 403) return Swal.fire('Access Denied', 'You do not have permission to edit.', 'error');

  bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
  Swal.fire('Updated!', 'Student record updated.', 'success');
  getStudents();
}

function deleteStudent(id) {
  Swal.fire({
    title: 'Are you sure?',
    text: "You won't be able to revert this!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Yes, delete it!'
  }).then(async (result) => {
    if (result.isConfirmed) {
      const res = await fetch(`${BASE_URL}/students/${id}`, { method: "DELETE", headers: { Authorization: token } });
      
      if (res.status === 403) return Swal.fire('Access Denied', 'Only Admins can delete students.', 'error');

      Swal.fire('Deleted!', 'Student removed.', 'success');
      getStudents();
    }
  })
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role"); 
  window.location.href = "login.html";
}

// 🔥 NEW: Function to open the enrollment dropdown
async function enrollStudentPrompt(studentId) {
  const { value: courseId } = await Swal.fire({
    title: 'Enroll in Course',
    input: 'select',
    inputOptions: {
      '1': 'Advanced Data Structures',
      '2': 'Cloud Computing with AWS',
      '3': 'Machine Learning Fundamentals'
    },
    inputPlaceholder: 'Select a course',
    showCancelButton: true,
    confirmButtonText: 'Enroll'
  });

  if (courseId) {
    const res = await fetch(`${BASE_URL}/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: token },
      body: JSON.stringify({ student_id: studentId, course_id: courseId })
    });
    
    const data = await res.json();
    
    if (res.ok) {
        Swal.fire('Enrolled!', data.message, 'success');
    } else {
        Swal.fire('Notice', data.message, 'info'); 
    }
  }
}

applyRBAC();
window.onload = getStudents;