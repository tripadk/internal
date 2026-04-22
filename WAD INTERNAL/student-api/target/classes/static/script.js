const API_BASE = "http://localhost:8080";
let editingStudentId = null;

// Applies stored theme and syncs toggle state on page load.
function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "dark";
  document.body.classList.toggle("light-theme", savedTheme === "light");

  const toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.checked = savedTheme === "dark";
  }
}

// Toggles between dark and light UI themes.
function toggleTheme() {
  const toggle = document.getElementById("themeToggle");
  const isDark = toggle && toggle.checked;

  document.body.classList.toggle("light-theme", !isDark);
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

// Shows a message in either login or app page.
function showMessage(text, isError = false) {
  const loginMessage = document.getElementById("loginMessage");
  const appMessage = document.getElementById("appMessage");
  const target = loginMessage || appMessage;

  if (!target) {
    return;
  }

  target.textContent = text;
  target.style.color = isError ? "#b00020" : "#1b5e20";
}

// Returns the JWT token from localStorage.
function getToken() {
  return localStorage.getItem("token");
}

// Returns common headers and automatically adds JWT token.
function getAuthHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: "Bearer " + getToken()
  };
}

// Redirects to login page if token is missing.
function ensureLoggedIn() {
  if (!getToken()) {
    window.location.href = "login.html";
  }
}

// Logs out user by clearing token and redirecting to login.
function logoutUser() {
  localStorage.removeItem("token");
  window.location.href = "login.html";
}

// Calls POST /login and stores JWT token in localStorage.
async function loginUser() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    const response = await fetch(API_BASE + "/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      throw new Error("Invalid username or password");
    }

    const data = await response.json();

    if (!data.token) {
      throw new Error("Token not received from server");
    }

    localStorage.setItem("token", data.token);
    showMessage("Login successful!");
    window.location.href = "app.html";
  } catch (error) {
    showMessage(error.message, true);
  }
}

// Calls GET /api/students and renders the students table.
async function getStudents() {
  try {
    const response = await fetch(API_BASE + "/api/students", {
      method: "GET",
      headers: getAuthHeaders()
    });

    if (response.status === 401 || response.status === 403) {
      logoutUser();
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to load students");
    }

    const students = await response.json();
    const tbody = document.getElementById("studentsBody");
    tbody.innerHTML = "";

    students.forEach(function (student) {
      const row = createStudentRow(student);
      tbody.appendChild(row);
    });
  } catch (error) {
    showMessage(error.message, true);
  }
}

// Creates one student table row in either normal mode or edit mode.
function createStudentRow(student) {
  const row = document.createElement("tr");
  const isEditing = editingStudentId === student.id;

  if (!isEditing) {
    row.innerHTML =
      "<td>" + student.id + "</td>" +
      "<td>" + student.name + "</td>" +
      "<td>" + student.email + "</td>" +
      "<td>" + student.course + "</td>" +
      "<td>" +
        '<button class="small-btn" onclick="startEdit(' + student.id + ')">Edit</button>' +
        '<button class="small-btn danger" onclick="deleteStudent(' + student.id + ')">Delete</button>' +
      "</td>";

    return row;
  }

  row.innerHTML =
    "<td>" + student.id + "</td>" +
    '<td><input id="edit-name-' + student.id + '" class="inline-input" type="text" value="' + escapeHtml(student.name) + '"></td>' +
    '<td><input id="edit-email-' + student.id + '" class="inline-input" type="email" value="' + escapeHtml(student.email) + '"></td>' +
    '<td><input id="edit-course-' + student.id + '" class="inline-input" type="text" value="' + escapeHtml(student.course) + '"></td>' +
    "<td>" +
      '<button class="small-btn" onclick="saveEdit(' + student.id + ')">Save</button>' +
      '<button class="small-btn secondary" onclick="cancelEdit()">Cancel</button>' +
    "</td>";

  return row;
}

// Escapes text to keep inline input values safe.
function escapeHtml(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Puts a row into inline edit mode.
function startEdit(id) {
  editingStudentId = id;
  getStudents();
}

// Cancels inline edit mode and restores row display values.
function cancelEdit() {
  editingStudentId = null;
  getStudents();
}

// Calls POST /api/students to add a new student.
async function addStudent() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const course = document.getElementById("course").value.trim();

  if (!name || !email || !course) {
    showMessage("Please fill all fields.", true);
    return;
  }

  try {
    const response = await fetch(API_BASE + "/api/students", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, email, course })
    });

    if (!response.ok) {
      throw new Error("Failed to add student");
    }

    document.getElementById("name").value = "";
    document.getElementById("email").value = "";
    document.getElementById("course").value = "";
    showMessage("Student added successfully.");
    getStudents();
  } catch (error) {
    showMessage(error.message, true);
  }
}

// Calls PUT /api/students/{id} using values from inline edit inputs.
async function saveEdit(id) {
  const name = document.getElementById("edit-name-" + id).value.trim();
  const email = document.getElementById("edit-email-" + id).value.trim();
  const course = document.getElementById("edit-course-" + id).value.trim();

  if (!name || !email || !course) {
    showMessage("Please fill all fields before saving.", true);
    return;
  }

  try {
    const response = await fetch(API_BASE + "/api/students/" + id, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, email, course })
    });

    if (!response.ok) {
      throw new Error("Failed to update student");
    }

    showMessage("Student updated successfully.");
    editingStudentId = null;
    getStudents();
  } catch (error) {
    showMessage(error.message, true);
  }
}

// Calls DELETE /api/students/{id} to remove a student without popups.
async function deleteStudent(id) {
  try {
    const response = await fetch(API_BASE + "/api/students/" + id, {
      method: "DELETE",
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error("Failed to delete student");
    }

    showMessage("Student deleted successfully.");
    getStudents();
  } catch (error) {
    showMessage(error.message, true);
  }
}
