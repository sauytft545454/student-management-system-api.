const BASE_URL = "http://127.0.0.1:3000";

async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if(!email || !password) return Swal.fire('Error', 'Please fill all fields', 'error');

  try {
      const res = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (res.ok) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("role", data.role);
          window.location.href = "index.html";
      } else {
          Swal.fire('Login Failed', data.message || "Invalid credentials", 'error');
      }
  } catch (error) {
      Swal.fire('Server Error', 'Is the backend running?', 'error');
  }
}

async function register() {
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-password").value;
  const role = document.getElementById("reg-role").value; 

  if(!email || !password) return Swal.fire('Error', 'Please fill all fields', 'error');

  try {
      const res = await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ email, password, role })
      });
      const data = await res.json();

      if (res.ok) {
          Swal.fire('Success!', data.message, 'success').then(() => {
              window.location.href = "login.html";
          });
      } else {
          Swal.fire('Registration Failed', data.message || "Error occurred", 'error');
      }
  } catch (error) {
      Swal.fire('Server Error', 'Is the backend running?', 'error');
  }
}