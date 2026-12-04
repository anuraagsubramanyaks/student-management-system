"use strict";

const STORAGE_KEY = "sms_students_v1";
const INITIALIZED_KEY = "sms_initialized_v1";

const SAMPLE_STUDENTS = [
  {
    id: "rec-1001",
    studentId: "STU-1001",
    name: "Aarav Sharma",
    email: "aarav.sharma@university.edu",
    department: "Computer Science",
    year: "3rd Year",
    gpa: 3.85,
    status: "Active",
    updatedAt: "2026-12-01T09:30:00.000Z"
  },
  {
    id: "rec-1002",
    studentId: "STU-1002",
    name: "Priya Nair",
    email: "priya.nair@university.edu",
    department: "Data Science",
    year: "2nd Year",
    gpa: 3.92,
    status: "Active",
    updatedAt: "2026-12-01T10:15:00.000Z"
  },
  {
    id: "rec-1003",
    studentId: "STU-1003",
    name: "Rohan Verma",
    email: "rohan.verma@university.edu",
    department: "Information Technology",
    year: "4th Year",
    gpa: 3.48,
    status: "Graduated",
    updatedAt: "2026-12-02T14:20:00.000Z"
  },
  {
    id: "rec-1004",
    studentId: "STU-1004",
    name: "Meera Kulkarni",
    email: "meera.kulkarni@university.edu",
    department: "Electronics",
    year: "1st Year",
    gpa: 3.65,
    status: "On Leave",
    updatedAt: "2026-12-02T16:45:00.000Z"
  }
];

let students = [];
let searchQuery = "";
let pendingDeleteId = null;
let viewingRecordId = null;
let toastTimer = null;

// DOM Elements
const studentForm = document.getElementById("studentForm");
const editingRecordIdInput = document.getElementById("editingRecordId");
const studentIdInput = document.getElementById("studentId");
const studentNameInput = document.getElementById("studentName");
const studentEmailInput = document.getElementById("studentEmail");
const studentDepartmentInput = document.getElementById("studentDepartment");
const studentYearInput = document.getElementById("studentYear");
const studentGpaInput = document.getElementById("studentGpa");
const studentStatusInput = document.getElementById("studentStatus");

const formHeading = document.getElementById("formHeading");
const formSubtitle = document.getElementById("formSubtitle");
const formModePill = document.getElementById("formModePill");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const loadDemoBtn = document.getElementById("loadDemoBtn");
const focusFormBtn = document.getElementById("focusFormBtn");

const totalStudentsCount = document.getElementById("totalStudentsCount");
const activeStudentsCount = document.getElementById("activeStudentsCount");
const departmentCount = document.getElementById("departmentCount");
const averageGpaValue = document.getElementById("averageGpaValue");
const recordCounterText = document.getElementById("recordCounterText");

const studentTableBody = document.getElementById("studentTableBody");
const emptyState = document.getElementById("emptyState");
const emptyStateIcon = document.getElementById("emptyStateIcon");
const emptyStateTitle = document.getElementById("emptyStateTitle");
const emptyStateText = document.getElementById("emptyStateText");
const emptyClearSearchBtn = document.getElementById("emptyClearSearchBtn");

const studentSearchInput = document.getElementById("studentSearchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");

const detailsModal = document.getElementById("detailsModal");
const detailsModalBody = document.getElementById("detailsModalBody");
const closeDetailsModalBtn = document.getElementById("closeDetailsModal");
const closeDetailsFooterBtn = document.getElementById("closeDetailsFooterBtn");
const detailsEditBtn = document.getElementById("detailsEditBtn");

const deleteModal = document.getElementById("deleteModal");
const deleteModalMessage = document.getElementById("deleteModalMessage");
const closeDeleteModalBtn = document.getElementById("closeDeleteModal");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const toastEl = document.getElementById("toast");

/**
 * Load student records from localStorage, seeding sample records on first visit.
 */
function loadStudents() {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!initialized && raw === null) {
      students = SAMPLE_STUDENTS.map((s) => ({ ...s }));
      saveStudents();
      localStorage.setItem(INITIALIZED_KEY, "true");
      return;
    }

    const parsed = raw ? JSON.parse(raw) : [];
    students = Array.isArray(parsed) ? parsed : [];
  } catch {
    students = [];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  localStorage.setItem(INITIALIZED_KEY, "true");
}

function generateRecordId() {
  return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "ST";
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

function getStatusClass(status) {
  if (status === "Active") return "status-badge--active";
  if (status === "On Leave") return "status-badge--leave";
  return "status-badge--graduated";
}

function showToast(message, variant = "default") {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.className = "toast";
  if (variant === "success") toastEl.classList.add("toast--success");
  if (variant === "danger") toastEl.classList.add("toast--danger");

  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 3000);
}

function clearFieldErrors() {
  const errorIds = [
    "studentIdError",
    "studentNameError",
    "studentEmailError",
    "studentDepartmentError",
    "studentYearError",
    "studentGpaError"
  ];
  errorIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });

  studentForm.querySelectorAll(".input-invalid").forEach((el) => {
    el.classList.remove("input-invalid");
  });
}

function setFieldError(inputEl, errorId, message) {
  inputEl.classList.add("input-invalid");
  const errorEl = document.getElementById(errorId);
  if (errorEl) errorEl.textContent = message;
}

function validateFormData(editingId) {
  clearFieldErrors();
  let isValid = true;

  const studentId = studentIdInput.value.trim();
  const name = studentNameInput.value.trim();
  const email = studentEmailInput.value.trim();
  const department = studentDepartmentInput.value.trim();
  const year = studentYearInput.value.trim();
  const gpaRaw = studentGpaInput.value.trim();
  const gpa = Number(gpaRaw);

  if (!studentId) {
    setFieldError(studentIdInput, "studentIdError", "Student ID is required.");
    isValid = false;
  } else {
    const duplicate = students.some(
      (s) => s.studentId.toLowerCase() === studentId.toLowerCase() && s.id !== editingId
    );
    if (duplicate) {
      setFieldError(studentIdInput, "studentIdError", "This Student ID already exists.");
      isValid = false;
    }
  }

  if (!name || name.length < 2) {
    setFieldError(studentNameInput, "studentNameError", "Please enter a valid full name.");
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailPattern.test(email)) {
    setFieldError(studentEmailInput, "studentEmailError", "Please enter a valid email address.");
    isValid = false;
  }

  if (!department) {
    setFieldError(studentDepartmentInput, "studentDepartmentError", "Please select a department.");
    isValid = false;
  }

  if (!year) {
    setFieldError(studentYearInput, "studentYearError", "Please select a year.");
    isValid = false;
  }

  if (gpaRaw === "" || Number.isNaN(gpa) || gpa < 0 || gpa > 4) {
    setFieldError(studentGpaInput, "studentGpaError", "GPA must be between 0.00 and 4.00.");
    isValid = false;
  }

  return isValid
    ? {
        studentId,
        name,
        email,
        department,
        year,
        gpa: Number(gpa.toFixed(2)),
        status: studentStatusInput.value
      }
    : null;
}

function resetFormMode() {
  studentForm.reset();
  editingRecordIdInput.value = "";
  clearFieldErrors();
  formHeading.textContent = "Add New Student";
  formSubtitle.textContent = "Enter student details to create a new record.";
  formModePill.textContent = "Create Mode";
  formModePill.classList.remove("mode-pill--edit");
  submitBtn.textContent = "Save Student";
  cancelEditBtn.classList.add("hidden");
}

function startEditStudent(recordId) {
  const student = students.find((s) => s.id === recordId);
  if (!student) return;

  clearFieldErrors();
  editingRecordIdInput.value = student.id;
  studentIdInput.value = student.studentId;
  studentNameInput.value = student.name;
  studentEmailInput.value = student.email;
  studentDepartmentInput.value = student.department;
  studentYearInput.value = student.year;
  studentGpaInput.value = student.gpa.toFixed(2);
  studentStatusInput.value = student.status;

  formHeading.textContent = "Edit Student Record";
  formSubtitle.textContent = `Updating ${student.name} (${student.studentId})`;
  formModePill.textContent = "Edit Mode";
  formModePill.classList.add("mode-pill--edit");
  submitBtn.textContent = "Update Student";
  cancelEditBtn.classList.remove("hidden");

  studentNameInput.focus();
}

function updateStats() {
  const total = students.length;
  const active = students.filter((s) => s.status === "Active").length;
  const uniqueDepartments = new Set(students.map((s) => s.department)).size;
  const avgGpa =
    total > 0
      ? students.reduce((sum, s) => sum + Number(s.gpa || 0), 0) / total
      : 0;

  totalStudentsCount.textContent = String(total);
  activeStudentsCount.textContent = String(active);
  departmentCount.textContent = String(uniqueDepartments);
  averageGpaValue.textContent = avgGpa.toFixed(2);
}

function getFilteredStudents() {
  const query = searchQuery.trim().toLowerCase();
  if (!query) return students;

  return students.filter((student) => {
    const matchesName = student.name.toLowerCase().includes(query);
    const matchesId = student.studentId.toLowerCase().includes(query);
    return matchesName || matchesId;
  });
}

function renderStudents() {
  updateStats();

  const trimmedQuery = searchQuery.trim();
  const filtered = getFilteredStudents();

  clearSearchBtn.classList.toggle("hidden", trimmedQuery.length === 0);

  if (trimmedQuery) {
    recordCounterText.textContent = `Showing ${filtered.length} of ${students.length} ${students.length === 1 ? "record" : "records"}`;
  } else {
    recordCounterText.textContent = `${students.length} ${students.length === 1 ? "record" : "records"}`;
  }

  if (filtered.length === 0) {
    studentTableBody.innerHTML = "";
    emptyState.classList.remove("hidden");

    if (students.length > 0 && trimmedQuery) {
      emptyStateIcon.textContent = "🔍";
      emptyStateTitle.textContent = "No students found";
      emptyStateText.textContent = `No student records matched "${trimmedQuery}". Try searching by a different name or Student ID.`;
      emptyClearSearchBtn.classList.remove("hidden");
    } else {
      emptyStateIcon.textContent = "📋";
      emptyStateTitle.textContent = "No student records yet";
      emptyStateText.textContent = "Add a student using the form or load sample data to get started.";
      emptyClearSearchBtn.classList.add("hidden");
    }
    return;
  }

  emptyState.classList.add("hidden");
  emptyClearSearchBtn.classList.add("hidden");

  studentTableBody.innerHTML = filtered
    .map((student) => {
      const initials = escapeHtml(getInitials(student.name));
      const statusClass = getStatusClass(student.status);

      return `
        <tr>
          <td><span class="student-id-chip">${escapeHtml(student.studentId)}</span></td>
          <td>
            <div class="student-person">
              <div class="avatar" aria-hidden="true">${initials}</div>
              <div>
                <div class="student-name">${escapeHtml(student.name)}</div>
                <div class="student-email">${escapeHtml(student.email)}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(student.department)}</td>
          <td>${escapeHtml(student.year)}</td>
          <td><span class="gpa-value">${Number(student.gpa).toFixed(2)}</span></td>
          <td><span class="status-badge ${statusClass}">${escapeHtml(student.status)}</span></td>
          <td class="text-right">
            <div class="action-group">
              <button type="button" class="btn btn-ghost btn-sm" data-action="view" data-id="${escapeHtml(student.id)}">
                View
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(student.id)}">
                Edit
              </button>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHtml(student.id)}">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function openDetailsModal(recordId) {
  const student = students.find((s) => s.id === recordId);
  if (!student) return;

  viewingRecordId = recordId;
  const formattedUpdated = student.updatedAt
    ? new Date(student.updatedAt).toLocaleString()
    : "—";

  detailsModalBody.innerHTML = `
    <div class="details-hero">
      <div class="details-avatar" aria-hidden="true">${escapeHtml(getInitials(student.name))}</div>
      <div>
        <h4 class="details-name">${escapeHtml(student.name)}</h4>
        <p class="details-email">${escapeHtml(student.email)}</p>
      </div>
    </div>
    <div class="details-grid">
      <div class="detail-item">
        <span class="detail-label">Student ID</span>
        <span class="detail-value">${escapeHtml(student.studentId)}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Department</span>
        <span class="detail-value">${escapeHtml(student.department)}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Academic Year</span>
        <span class="detail-value">${escapeHtml(student.year)}</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">GPA</span>
        <span class="detail-value">${Number(student.gpa).toFixed(2)} / 4.00</span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Status</span>
        <span class="detail-value">
          <span class="status-badge ${getStatusClass(student.status)}">${escapeHtml(student.status)}</span>
        </span>
      </div>
      <div class="detail-item">
        <span class="detail-label">Last Updated</span>
        <span class="detail-value">${escapeHtml(formattedUpdated)}</span>
      </div>
    </div>
  `;

  detailsModal.classList.remove("hidden");
}

function closeDetailsModal() {
  viewingRecordId = null;
  detailsModal.classList.add("hidden");
}

function clearSearch() {
  searchQuery = "";
  studentSearchInput.value = "";
  renderStudents();
  studentSearchInput.focus();
}

function openDeleteModal(recordId) {
  const student = students.find((s) => s.id === recordId);
  if (!student) return;

  pendingDeleteId = recordId;
  deleteModalMessage.textContent = `Are you sure you want to delete ${student.name} (${student.studentId})? This action cannot be undone.`;
  deleteModal.classList.remove("hidden");
}

function closeDeleteModal() {
  pendingDeleteId = null;
  deleteModal.classList.add("hidden");
}

function deleteStudent(recordId) {
  const target = students.find((s) => s.id === recordId);
  if (!target) return;

  students = students.filter((s) => s.id !== recordId);
  saveStudents();

  if (editingRecordIdInput.value === recordId) {
    resetFormMode();
  }

  renderStudents();
  showToast(`Deleted ${target.name} (${target.studentId}).`, "danger");
}

// Event Listeners
studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const editingId = editingRecordIdInput.value.trim();
  const validated = validateFormData(editingId);
  if (!validated) return;

  const now = new Date().toISOString();

  if (editingId) {
    students = students.map((student) =>
      student.id === editingId
        ? { ...student, ...validated, updatedAt: now }
        : student
    );
    saveStudents();
    resetFormMode();
    renderStudents();
    showToast(`Updated ${validated.name} (${validated.studentId}).`, "success");
    return;
  }

  const newStudent = {
    id: generateRecordId(),
    ...validated,
    updatedAt: now
  };
  students.unshift(newStudent);
  saveStudents();
  resetFormMode();
  renderStudents();
  showToast(`Added ${newStudent.name} (${newStudent.studentId}).`, "success");
});

cancelEditBtn.addEventListener("click", () => {
  resetFormMode();
});

focusFormBtn.addEventListener("click", () => {
  studentIdInput.focus();
  studentForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

loadDemoBtn.addEventListener("click", () => {
  const existingIds = new Set(students.map((s) => s.studentId.toLowerCase()));
  const additions = SAMPLE_STUDENTS.filter(
    (sample) => !existingIds.has(sample.studentId.toLowerCase())
  ).map((sample) => ({ ...sample, id: generateRecordId() }));

  if (additions.length === 0) {
    showToast("Sample student records are already loaded.");
    return;
  }

  students = [...additions, ...students];
  saveStudents();
  renderStudents();
  showToast(`Loaded ${additions.length} sample student records.`, "success");
});

studentSearchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderStudents();
});

clearSearchBtn.addEventListener("click", clearSearch);
emptyClearSearchBtn.addEventListener("click", clearSearch);

studentTableBody.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const recordId = btn.dataset.id;

  if (action === "view") {
    openDetailsModal(recordId);
  } else if (action === "edit") {
    startEditStudent(recordId);
  } else if (action === "delete") {
    openDeleteModal(recordId);
  }
});

closeDetailsModalBtn.addEventListener("click", closeDetailsModal);
closeDetailsFooterBtn.addEventListener("click", closeDetailsModal);

detailsEditBtn.addEventListener("click", () => {
  if (!viewingRecordId) return;
  const targetId = viewingRecordId;
  closeDetailsModal();
  startEditStudent(targetId);
});

detailsModal.addEventListener("click", (event) => {
  if (event.target === detailsModal) {
    closeDetailsModal();
  }
});

closeDeleteModalBtn.addEventListener("click", closeDeleteModal);
cancelDeleteBtn.addEventListener("click", closeDeleteModal);

confirmDeleteBtn.addEventListener("click", () => {
  if (pendingDeleteId) {
    deleteStudent(pendingDeleteId);
  }
  closeDeleteModal();
});

deleteModal.addEventListener("click", (event) => {
  if (event.target === deleteModal) {
    closeDeleteModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!detailsModal.classList.contains("hidden")) {
      closeDetailsModal();
    }
    if (!deleteModal.classList.contains("hidden")) {
      closeDeleteModal();
    }
  }
});

// Initialize Dashboard
loadStudents();
renderStudents();
