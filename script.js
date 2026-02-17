import { auth, db, studentsCollectionName } from "./firebase-config.js";
import {
  collection,
  doc,
  runTransaction,
  deleteDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";

const studentsCol = collection(db, studentsCollectionName);


const form = document.getElementById("student-form");
const studentList = document.getElementById("student-list");
const message = document.getElementById("message");
const studentCount = document.getElementById("student-count");
const universitySelect = document.getElementById("student-university");
const facultySelect = document.getElementById("student-faculty");
const departmentSelect = document.getElementById("student-department");
const signedInUser = document.getElementById("signed-in-user");
const logoutBtn = document.getElementById("logout-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const GOVERNMENT_UNIVERSITIES = [
  "University of Colombo",
  "University of Peradeniya",
  "University of Sri Jayewardenepura",
  "University of Kelaniya",
  "University of Moratuwa",
  "University of Jaffna",
  "University of Ruhuna",
  "The Open University of Sri Lanka",
  "Eastern University, Sri Lanka",
  "South Eastern University of Sri Lanka",
  "Rajarata University of Sri Lanka",
  "Sabaragamuwa University of Sri Lanka",
  "Wayamba University of Sri Lanka",
  "Uva Wellassa University of Sri Lanka",
  "University of the Visual and Performing Arts",
  "Gampaha Wickramarachchi University of Indigenous Medicine",
  "University of Vavuniya"
];

const UNIVERSITY_FACULTY_DATA = {
  "University of Colombo": {
    "Faculty of Arts": ["Department of Economics", "Department of English", "Department of Sociology"],
    "Faculty of Education": ["Department of Early Childhood and Primary Education", "Department of Educational Psychology", "Department of Secondary and Tertiary Education"],
    "Faculty of Indigenous Medicine": ["Department of Ayurveda Pharmacology, Pharmaceutics and Community Medicine", "Department of Kaumarabhrithya and Stree Roga", "Department of Kaya Chikitsa and Deshiya Chikitsa"],
    "Faculty of Law": ["Department of Commercial Law", "Department of Private and Comparative Law", "Department of Public and International Law"],
    "Faculty of Management and Finance": ["Department of Accounting", "Department of Finance", "Department of Marketing"],
    "Faculty of Medicine": ["Department of Community Medicine", "Department of Obstetrics and Gynaecology", "Department of Surgery"],
    "Faculty of Science": ["Department of Chemistry", "Department of Mathematics", "Department of Physics"],
    "Faculty of Technology": ["Agricultural Technology", "Environmental Technology", "Instrumentation and Automation Technology", "Information and Communication Technology"]
  },
  "University of Peradeniya": {
    "Faculty of Agriculture": ["Department of Agricultural Biology", "Department of Crop Science", "Department of Animal Science"],
    "Faculty of Allied Health Sciences": ["Department of Medical Laboratory Sciences", "Department of Nursing", "Department of Pharmacy"],
    "Faculty of Arts": ["Department of Economics and Statistics", "Department of English", "Department of Geography"],
    "Faculty of Dental Sciences": ["Department of Oral Medicine and Periodontology", "Department of Oral and Maxillofacial Surgery", "Department of Conservative Dentistry"],
    "Faculty of Engineering": ["Department of Civil Engineering", "Department of Electrical and Electronic Engineering", "Department of Mechanical Engineering"],
    "Faculty of Management": ["Department of Accounting and Finance", "Department of Business Administration", "Department of Human Resource Management"],
    "Faculty of Medicine": ["Department of Community Medicine", "Department of Paediatrics", "Department of Surgery"],
    "Faculty of Science": ["Department of Botany", "Department of Chemistry", "Department of Physics"],
    "Faculty of Veterinary Medicine and Animal Science": ["Department of Basic Veterinary Sciences", "Department of Farm Animal Production and Health", "Department of Veterinary Clinical Sciences"]
  },
  "University of Sri Jayewardenepura": {
    "Faculty of Humanities and Social Sciences": ["Department of Economics", "Department of Geography", "Department of Sociology and Anthropology"],
    "Faculty of Applied Sciences": ["Department of Chemistry", "Department of Computer Science", "Department of Mathematics"],
    "Faculty of Management Studies and Commerce": ["Department of Accounting", "Department of Finance", "Department of Marketing Management"],
    "Faculty of Medical Sciences": ["Department of Community Medicine", "Department of Pathology", "Department of Surgery"],
    "Faculty of Allied Health Sciences": ["Department of Nursing and Midwifery", "Department of Pharmacy", "Department of Medical Laboratory Sciences"],
    "Faculty of Technology": ["Department of Engineering Technology", "Department of Information and Communication Technology", "Department of Biosystems Technology"],
    "Faculty of Engineering": ["Department of Civil Engineering", "Department of Electrical and Electronic Engineering", "Department of Mechanical Engineering"],
    "Faculty of Computing": ["Department of Computer Science", "Department of Software Engineering", "Department of Information Systems"],
    "Faculty of Urban and Aquatic Bioresources": ["Department of Aquatic Science and Technology", "Department of Urban Bioresources", "Department of Environmental and Resource Management"],
    "Faculty of Dental Sciences": ["Department of Conservative Dentistry", "Department of Oral and Maxillofacial Surgery", "Department of Prosthodontics"]
  },
  "University of Kelaniya": {
    "Faculty of Commerce and Management Studies": ["Department of Accountancy", "Department of Finance", "Department of Marketing Management"],
    "Faculty of Computing and Technology": ["Department of Information Technology", "Department of Software Engineering", "Department of Industrial Management"],
    "Faculty of Humanities": ["Department of English", "Department of Sinhala", "Department of Linguistics"],
    "Faculty of Medicine": ["Department of Community Medicine", "Department of Medicine", "Department of Surgery"],
    "Faculty of Science": ["Department of Chemistry", "Department of Mathematics", "Department of Physics and Electronics"],
    "Faculty of Social Sciences": ["Department of Economics", "Department of International Studies", "Department of Sociology"]
  },
  "University of Moratuwa": {
    "Faculty of Architecture": ["Department of Architecture", "Department of Building Economics", "Department of Town and Country Planning"],
    "Faculty of Engineering": ["Department of Civil Engineering", "Department of Computer Science and Engineering", "Department of Mechanical Engineering"],
    "Faculty of Information Technology": ["Department of Information Technology", "Department of Computational Mathematics", "Department of Interdisciplinary Studies"],
    "Faculty of Business": ["Department of Industrial Management", "Department of Accounting and Finance", "Department of Decision Sciences"],
    "Faculty of Medicine": ["Department of Community Medicine and Family Medicine", "Department of Pharmacology", "Department of Surgery and Anesthesia"]
  },
  "University of Jaffna": {
    "Faculty of Agriculture": ["Department of Agricultural Biology", "Department of Agronomy", "Department of Animal Science"],
    "Faculty of Allied Health Sciences": ["Department of Nursing", "Department of Pharmacy", "Department of Medical Laboratory Sciences"],
    "Faculty of Arts": ["Department of Economics", "Department of Fine Arts", "Department of Geography"],
    "Faculty of Engineering": ["Department of Civil Engineering", "Department of Computer Engineering", "Department of Electrical and Electronic Engineering"],
    "Faculty of Hindu Studies": ["Department of Hindu Civilization", "Department of Saiva Siddhanta", "Department of Sanskrit"],
    "Faculty of Management Studies and Commerce": ["Department of Accounting", "Department of Financial Management", "Department of Marketing"],
    "Faculty of Medicine": ["Department of Community and Family Medicine", "Department of Obstetrics and Gynaecology", "Department of Surgery"],
    "Faculty of Science": ["Department of Chemistry", "Department of Computer Science", "Department of Mathematics and Statistics"],
    "Faculty of Technology": ["Department of Engineering Technology", "Department of Information and Communication Technology", "Department of Bio-Systems Technology"],
    "Sir Ponnambalam Ramanathan Faculty of Performing and Visual Arts": ["Department of Dance", "Department of Music", "Department of Drama and Theatre Arts"]
  },
  "University of Ruhuna": {
    "Faculty of Agriculture": ["Department of Agricultural Biology", "Department of Crop Science", "Department of Soil Science"],
    "Faculty of Allied Health Sciences": ["Department of Nursing", "Department of Pharmacy", "Department of Medical Laboratory Sciences"],
    "Faculty of Engineering": ["Department of Civil and Environmental Engineering", "Department of Electrical and Information Engineering", "Department of Mechanical and Manufacturing Engineering"],
    "Faculty of Fisheries and Marine Sciences and Technology": ["Department of Fisheries and Aquaculture", "Department of Marine Biology", "Department of Oceanography and Marine Geology"],
    "Faculty of Humanities and Social Sciences": ["Department of Economics", "Department of English Language Teaching", "Department of Sociology"],
    "Faculty of Management and Finance": ["Department of Accountancy", "Department of Finance", "Department of Marketing"],
    "Faculty of Medicine": ["Department of Community Medicine", "Department of Paediatrics", "Department of Surgery"],
    "Faculty of Science": ["Department of Chemistry", "Department of Mathematics", "Department of Physics"],
    "Faculty of Technology": ["Department of Engineering Technology", "Department of Information and Communication Technology", "Department of Biosystems Technology"]
  },
  "The Open University of Sri Lanka": {
    "Faculty of Education": ["Department of Early Childhood and Primary Education", "Department of Secondary and Tertiary Education", "Department of Special Needs Education"],
    "Faculty of Engineering Technology": ["Department of Civil Engineering", "Department of Electrical and Computer Engineering", "Department of Mechanical Engineering"],
    "Faculty of Health Sciences": ["Department of Nursing", "Department of Pharmacy", "Department of Medical Laboratory Sciences"],
    "Faculty of Humanities and Social Sciences": ["Department of Legal Studies", "Department of Language Studies", "Department of Social Studies"],
    "Faculty of Natural Sciences": ["Department of Mathematics and Computer Science", "Department of Chemistry", "Department of Physics"],
    "Faculty of Management Studies": ["Department of Accounting and Finance", "Department of Human Resource Management", "Department of Marketing Management"]
  },
  "Eastern University, Sri Lanka": {
    "Faculty of Agriculture": ["Department of Agricultural Biology", "Department of Crop Science", "Department of Agricultural Economics"],
    "Faculty of Arts and Culture": ["Department of Arabic", "Department of Fine Arts", "Department of Geography"],
    "Faculty of Commerce and Management": ["Department of Commerce", "Department of Economics", "Department of Management"],
    "Faculty of Health-Care Sciences": ["Department of Nursing", "Department of Pharmacy", "Department of Medical Laboratory Sciences"],
    "Faculty of Science": ["Department of Chemistry", "Department of Mathematics", "Department of Physics"],
    "Faculty of Technology": ["Department of Engineering Technology", "Department of Information and Communication Technology", "Department of Biosystems Technology"]
  },
  "South Eastern University of Sri Lanka": {
    "Faculty of Applied Sciences": ["Department of Biological Sciences", "Department of Computer Science", "Department of Mathematical Sciences"],
    "Faculty of Arts and Culture": ["Department of English Language Teaching", "Department of Languages", "Department of Social Sciences"],
    "Faculty of Management and Commerce": ["Department of Accountancy and Finance", "Department of Management", "Department of Marketing"],
    "Faculty of Islamic Studies and Arabic Language": ["Department of Arabic Language", "Department of Islamic Studies", "Department of Islamic Thought and Civilization"],
    "Faculty of Engineering": ["Department of Civil Engineering", "Department of Electrical and Telecommunication Engineering", "Department of Mechanical Engineering"],
    "Faculty of Technology": ["Department of Engineering Technology", "Department of Information and Communication Technology", "Department of Biosystems Technology"]
  },
  "Rajarata University of Sri Lanka": {
    "Faculty of Agriculture": ["Department of Agricultural Systems", "Department of Animal and Food Sciences", "Department of Biological Sciences"],
    "Faculty of Applied Sciences": ["Department of Biological Sciences", "Department of Computing and Information Systems", "Department of Physical Sciences"],
    "Faculty of Management Studies": ["Department of Accountancy and Finance", "Department of Business Management", "Department of Tourism and Hospitality Management"],
    "Faculty of Medicine and Allied Sciences": ["Department of Community Medicine", "Department of Pathology", "Department of Surgery"],
    "Faculty of Social Sciences and Humanities": ["Department of Economics", "Department of English Language Teaching", "Department of Social Sciences"],
    "Faculty of Technology": ["Department of Engineering Technology", "Department of Information and Communication Technology", "Department of Biosystems Technology"]
  },
  "Sabaragamuwa University of Sri Lanka": {
    "Faculty of Agricultural Sciences": ["Department of Agribusiness Management", "Department of Export Agriculture", "Department of Livestock Production"],
    "Faculty of Applied Sciences": ["Department of Computing and Information Systems", "Department of Food Science and Technology", "Department of Natural Sciences"],
    "Faculty of Geomatics": ["Department of Remote Sensing and GIS", "Department of Surveying and Geodesy", "Department of Land Information Management"],
    "Faculty of Management Studies": ["Department of Accountancy and Finance", "Department of Business Management", "Department of Tourism Management"],
    "Faculty of Social Sciences and Languages": ["Department of Economics and Statistics", "Department of English Language Teaching", "Department of Languages"],
    "Faculty of Technology": ["Department of Engineering Technology", "Department of Information and Communication Technology", "Department of Biosystems Technology"]
  },
  "Wayamba University of Sri Lanka": {
    "Faculty of Agriculture and Plantation Management": ["Department of Agribusiness Management", "Department of Horticulture and Landscape Gardening", "Department of Plantation Management"],
    "Faculty of Applied Sciences": ["Department of Computing and Information Systems", "Department of Electronics", "Department of Industrial Management"],
    "Faculty of Business Studies and Finance": ["Department of Accountancy", "Department of Banking and Finance", "Department of Marketing Management"],
    "Faculty of Livestock, Fisheries and Nutrition": ["Department of Livestock and Avian Sciences", "Department of Aquaculture and Fisheries", "Department of Applied Nutrition"],
    "Faculty of Technology": ["Department of Engineering Technology", "Department of Information and Communication Technology", "Department of Biosystems Technology"]
  },
  "Uva Wellassa University of Sri Lanka": {
    "Faculty of Animal Science and Export Agriculture": ["Department of Animal Science", "Department of Export Agriculture", "Department of Food Science and Technology"],
    "Faculty of Applied Sciences": ["Department of Computer Science and Informatics", "Department of Biosystems Science", "Department of Physical Sciences"],
    "Faculty of Management": ["Department of Management Sciences", "Department of Entrepreneurship and Innovation", "Department of Business Analytics"],
    "Faculty of Technological Studies": ["Department of Industrial Information Technology", "Department of Mechatronics and Automation", "Department of Materials Science and Technology"]
  },
  "University of the Visual and Performing Arts": {
    "Faculty of Dance and Drama": ["Department of Dance", "Department of Drama and Theatre Arts", "Department of Choreography"],
    "Faculty of Music": ["Department of Eastern Music", "Department of Western Music", "Department of Musicology"],
    "Faculty of Visual Arts": ["Department of Drawing and Painting", "Department of Sculpture", "Department of Multimedia Arts"]
  },
  "Gampaha Wickramarachchi University of Indigenous Medicine": {
    "Faculty of Indigenous Medicine": ["Department of Ayurveda Basic Principles, Anatomy and Physiology", "Department of Ayurveda Pharmacology, Pharmaceutics and Community Medicine", "Department of Kaya Chikitsa and Deshiya Chikitsa"]
  },
  "University of Vavuniya": {
    "Faculty of Applied Science": ["Department of Bio-Science", "Department of Physical Science", "Department of ICT Foundation Studies"],
    "Faculty of Business Studies": ["Department of Accounting and Finance", "Department of Business Economics", "Department of Management and Entrepreneurship"],
    "Faculty of Technological Studies": ["Department of Information and Communication Technology", "Department of Software Technology", "Department of Network Technology"]
  }
};

let students = [];
let unsubscribeStudents = null;
let subscribedUid = "";
let currentUserUid = "";
let currentUserEmail = "";
let hasShownConnectedMessage = false;
let editingStudentId = "";

initializeSelectors();
renderStudents();

onAuthStateChanged(auth, function (user) {
  if (!user) {
    if (unsubscribeStudents) {
      unsubscribeStudents();
      unsubscribeStudents = null;
      subscribedUid = "";
    }
    currentUserUid = "";
    currentUserEmail = "";
    students = [];
    exitEditMode();
    renderStudents();
    
    // Update auth UI — show as not signed in
    if (signedInUser) {
      signedInUser.textContent = "Not signed in";
      signedInUser.style.color = "#8291ab";
    }
    
    window.location.href = "login.html";
    return;
  }

  currentUserUid = user.uid;
  currentUserEmail = normalizeEmail(user.email);
  ensureStudentsSubscription(user.uid);

  // Update auth UI with user display name + loading state
  const displayName = user.displayName || user.email || "User";
  if (signedInUser) {
    signedInUser.textContent = displayName;
    signedInUser.style.color = "#32506d";
  }

  if (!hasShownConnectedMessage) {
    hasShownConnectedMessage = true;
    showMessage("Signed in with Google. Loading data...", "success");
  }
});

if (logoutBtn) {
  logoutBtn.addEventListener("click", async function () {
    try {
      await signOut(auth);
      window.location.href = "login.html";
    } catch (_error) {
      showMessage("Failed to sign out.", "error");
    }
  });
}

if (cancelEditBtn) {
  cancelEditBtn.addEventListener("click", function () {
    form.reset();
    resetFacultyAndDepartment();
    exitEditMode();
    showMessage("Edit cancelled.", "");
  });
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const submitButton = form.querySelector('button[type="submit"]');
  const originalLabel = submitButton ? submitButton.textContent : "";
  const isEditMode = Boolean(editingStudentId);

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = isEditMode ? "Updating..." : "Saving...";
  }

  const formData = new FormData(form);
  const contactRaw = getFormValue(formData, "contact");
  const normalizedContact = normalizeContact(contactRaw);
  const normalizedStudentId = normalizeStudentId(getFormValue(formData, "studentId"));

  const student = {
    name: getFormValue(formData, "name"),
    studentId: getFormValue(formData, "studentId"),
    contact: normalizedContact,
    email: getFormValue(formData, "email"),
    university: getFormValue(formData, "university"),
    faculty: getFormValue(formData, "faculty"),
    department: getFormValue(formData, "department"),
    year: getFormValue(formData, "year")
  };

  const currentUser = auth.currentUser;
  if (!currentUser) {
    showMessage("Session not ready. Please try again.", "error");
    restoreSubmitButton(submitButton, originalLabel);
    return;
  }

  if (
    !student.name ||
    !student.studentId ||
    !student.contact ||
    !student.email ||
    !student.university ||
    !student.faculty ||
    !student.department ||
    !student.year
  ) {
    showMessage("Please fill in all fields.", "error");
    restoreSubmitButton(submitButton, originalLabel);
    return;
  }

  if (!isValidContact(student.contact)) {
    showMessage("Enter a valid Sri Lankan contact number (e.g., 0771234567 or +94771234567).", "error");
    restoreSubmitButton(submitButton, originalLabel);
    return;
  }

  const existsLocally = students.some(function (item) {
    return (
      isOwnedByUser(item, currentUser.uid, currentUser.email) &&
      normalizeStudentId(item.studentId) === normalizedStudentId &&
      item.id !== editingStudentId
    );
  });

  if (existsLocally) {
    showMessage("This Student ID already exists.", "error");
    restoreSubmitButton(submitButton, originalLabel);
    return;
  }

  try {
    if (isEditMode) {
      await runTransaction(db, async function (transaction) {
        const studentRef = doc(db, studentsCollectionName, editingStudentId);
        const existingDoc = await transaction.get(studentRef);

        if (!existingDoc.exists()) {
          throw new Error("record-not-found");
        }

        const existingData = existingDoc.data();
        if (!isOwnedByUser(existingData, currentUser.uid, currentUser.email)) {
          throw new Error("not-owner");
        }

        const updatePayload = {
          ...student,
          studentIdNormalized: normalizedStudentId,
          updatedAt: serverTimestamp()
        };

        if (!existingData.createdByUid) {
          updatePayload.createdByUid = currentUser.uid;
        }

        transaction.update(studentRef, updatePayload);
      });

      showMessage("Student updated successfully.", "success");
    } else {
      const studentDocId = makeStudentDocumentId(currentUser.uid, normalizedStudentId);

      await runTransaction(db, async function (transaction) {
        const studentRef = doc(db, studentsCollectionName, studentDocId);
        const existingDoc = await transaction.get(studentRef);

        if (existingDoc.exists()) {
          throw new Error("duplicate-student-id");
        }

        transaction.set(studentRef, {
          ...student,
          id: studentDocId,
          createdByUid: currentUser.uid,
          studentIdNormalized: normalizedStudentId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      });

      showMessage("Student saved successfully.", "success");
    }

    form.reset();
    resetFacultyAndDepartment();
    exitEditMode();
  } catch (error) {
    if (error && error.message === "duplicate-student-id") {
      showMessage("This Student ID already exists.", "error");
      return;
    }

    if (error && error.message === "record-not-found") {
      showMessage("Record not found. It may have been removed.", "error");
      return;
    }

    if (error && error.message === "not-owner") {
      showMessage("You can only edit your own records.", "error");
      return;
    }

    if (error && error.code && error.code.includes("permission-denied")) {
      showMessage("Permission denied. Update Firestore rules and auth settings.", "error");
      return;
    }

    showMessage("Failed to save student. Check browser console for details.", "error");
  } finally {
    restoreSubmitButton(submitButton, originalLabel);
  }
});

studentList.addEventListener("click", async function (event) {
  const editButton = event.target.closest("button[data-edit-id]");
  if (editButton) {
    const editId = editButton.getAttribute("data-edit-id");
    const selectedStudent = students.find(function (student) {
      return student.id === editId;
    });

    if (!selectedStudent) {
      showMessage("Selected record was not found.", "error");
      return;
    }

    if (!isOwnerRecord(selectedStudent)) {
      showMessage("You can only edit your own records.", "error");
      return;
    }

    enterEditMode(selectedStudent);
    return;
  }

  const deleteButton = event.target.closest("button[data-student-id]");
  if (!deleteButton) {
    return;
  }

  const id = deleteButton.getAttribute("data-student-id");
  if (!id) {
    showMessage("Invalid student record.", "error");
    return;
  }

  const selectedStudent = students.find(function (student) {
    return student.id === id;
  });

  if (!selectedStudent) {
    showMessage("Selected record was not found.", "error");
    return;
  }

  if (!isOwnerRecord(selectedStudent)) {
    showMessage("You can only delete your own records.", "error");
    return;
  }

  try {
    await deleteDoc(doc(db, studentsCollectionName, id));
    if (editingStudentId === id) {
      form.reset();
      resetFacultyAndDepartment();
      exitEditMode();
    }
    showMessage("Student deleted.", "success");
  } catch (error) {
    if (error && error.code && error.code.includes("permission-denied")) {
      showMessage("Permission denied. Update Firestore rules and auth settings.", "error");
      return;
    }

    showMessage("Failed to delete student.", "error");
  }
});

universitySelect.addEventListener("change", function () {
  const university = universitySelect.value;
  populateFaculties(university);
  clearDepartments("Select faculty first");
  showMessage("", "");
});

facultySelect.addEventListener("change", function () {
  const university = universitySelect.value;
  const faculty = facultySelect.value;
  populateDepartments(university, faculty);
});
function initializeSelectors() {
  setSelectOptions(universitySelect, "Select university", GOVERNMENT_UNIVERSITIES, false);
  resetFacultyAndDepartment();
}

function resetFacultyAndDepartment() {
  clearFaculties("Select university first");
  clearDepartments("Select faculty first");
}

function clearFaculties(placeholder) {
  setSelectOptions(facultySelect, placeholder, [], true);
}

function clearDepartments(placeholder) {
  setSelectOptions(departmentSelect, placeholder, [], true);
}

function populateFaculties(university) {
  const facultyMap = UNIVERSITY_FACULTY_DATA[university] || {};
  const faculties = Object.keys(facultyMap);

  if (faculties.length === 0) {
    clearFaculties("No faculties found");
    return;
  }

  setSelectOptions(facultySelect, "Select faculty", faculties, false);
}

function populateDepartments(university, faculty) {
  if (!university || !faculty) {
    clearDepartments("Select faculty first");
    return;
  }

  const departments =
    UNIVERSITY_FACULTY_DATA[university] && UNIVERSITY_FACULTY_DATA[university][faculty]
      ? UNIVERSITY_FACULTY_DATA[university][faculty]
      : [];

  if (departments.length === 0) {
    clearDepartments("No departments found");
    return;
  }

  setSelectOptions(departmentSelect, "Select department", departments, false);
}

function setSelectOptions(select, placeholder, options, disabled) {
  const optionMarkup = options
    .map(function (option) {
      return `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`;
    })
    .join("");

  select.innerHTML = `<option value="">${escapeHtml(placeholder)}</option>${optionMarkup}`;
  select.disabled = disabled;
  select.value = "";
}

function renderStudents() {
  updateStudentCount();

  if (students.length === 0) {
    studentList.innerHTML = '<tr><td colspan="9" class="empty">No student records yet.</td></tr>';
    return;
  }

  studentList.innerHTML = students
    .map(function (student) {
      const yearClass = getYearClass(student.year);
      const isOwner = isOwnerRecord(student);
      const actionMarkup = isOwner
        ? `
            <div class="action-buttons">
              <button class="edit-btn" data-edit-id="${student.id}" type="button">Edit</button>
              <button class="delete-btn" data-student-id="${student.id}" type="button">Delete</button>
            </div>
          `
        : '<span class="readonly-chip">View only</span>';

      return `
        <tr>
          <td>${escapeHtml(student.name)}</td>
          <td>${escapeHtml(student.studentId)}</td>
          <td>${escapeHtml(student.contact)}</td>
          <td>${escapeHtml(student.email)}</td>
          <td>${escapeHtml(student.university)}</td>
          <td>${escapeHtml(student.faculty)}</td>
          <td>${escapeHtml(student.department)}</td>
          <td><span class="year-chip ${yearClass}">${escapeHtml(student.year)}</span></td>
          <td>${actionMarkup}</td>
        </tr>
      `;
    })
    .join("");
}

function updateStudentCount() {
  if (!studentCount) {
    return;
  }

  const label = students.length === 1 ? "record" : "records";
  studentCount.textContent = `${students.length} ${label}`;
}

function getYearClass(year) {
  const value = String(year).toLowerCase();

  if (value === "1st year") {
    return "year-1";
  }

  if (value === "2nd year") {
    return "year-2";
  }

  if (value === "3rd year") {
    return "year-3";
  }

  if (value === "4th year") {
    return "year-4";
  }

  return "year-other";
}

function isValidContact(contact) {
  return /^(?:\+94|0)\d{9}$/.test(contact);
}

function normalizeContact(value) {
  return value.replace(/[\s-]/g, "");
}

function normalizeEmail(value) {
  return String(value ?? "").trim().toLowerCase();
}

function isOwnedByUser(student, userUid, userEmail) {
  const ownerUid = String(student && student.createdByUid ? student.createdByUid : "").trim();
  if (ownerUid && ownerUid === userUid) {
    return true;
  }

  const recordEmail = normalizeEmail(student ? student.email : "");
  const authEmail = normalizeEmail(userEmail);
  if (recordEmail && authEmail && recordEmail === authEmail) {
    return true;
  }

  return false;
}

function isOwnerRecord(student) {
  return isOwnedByUser(student, currentUserUid, currentUserEmail);
}

function showMessage(text, tone) {
  message.textContent = text;
  message.classList.remove("success", "error", "visible");

  if (tone === "success") {
    message.classList.add("success");
  }

  if (tone === "error") {
    message.classList.add("error");
  }

  // show message with animation
  if (text.trim()) {
    requestAnimationFrame(() => message.classList.add("visible"));
    
    // auto-hide after 4 seconds (for success) or 6 seconds (for error)
    const duration = tone === "error" ? 6000 : 4000;
    setTimeout(() => {
      message.classList.remove("visible");
    }, duration);
  }
}

function enterEditMode(student) {
  editingStudentId = student.id;

  setFieldValue("name", student.name);
  setFieldValue("studentId", student.studentId);
  setFieldValue("contact", student.contact);
  setFieldValue("email", student.email);
  setFieldValue("year", student.year);

  universitySelect.value = student.university || "";
  populateFaculties(universitySelect.value);
  facultySelect.value = student.faculty || "";
  populateDepartments(universitySelect.value, facultySelect.value);
  departmentSelect.value = student.department || "";

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) {
    submitButton.textContent = "Update Student";
  }

  if (cancelEditBtn) {
    cancelEditBtn.hidden = false;
  }

  showMessage("Editing your record. Update fields and click Update Student.", "");
}

function exitEditMode() {
  editingStudentId = "";

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) {
    submitButton.textContent = "Save Student";
  }

  if (cancelEditBtn) {
    cancelEditBtn.hidden = true;
  }
}

function setFieldValue(name, value) {
  const element = form.elements.namedItem(name);
  if (!element) {
    return;
  }

  element.value = value || "";
}

function ensureStudentsSubscription(userUid) {
  if (!userUid) {
    return;
  }

  if (unsubscribeStudents && subscribedUid === userUid) {
    return;
  }

  if (unsubscribeStudents) {
    unsubscribeStudents();
  }

  subscribedUid = userUid;
  unsubscribeStudents = subscribeToStudents();
}

function subscribeToStudents() {
  return onSnapshot(
    studentsCol,
    function (snapshot) {
      students = snapshot.docs
        .map(function (snapshotDoc) {
          return { id: snapshotDoc.id, ...snapshotDoc.data() };
        })
        .sort(function (a, b) {
          const aSeconds = a.createdAt && a.createdAt.seconds ? a.createdAt.seconds : 0;
          const bSeconds = b.createdAt && b.createdAt.seconds ? b.createdAt.seconds : 0;
          return bSeconds - aSeconds;
        });

      renderStudents();
    },
    function (error) {
      if (error && error.code && error.code.includes("permission-denied")) {
        showMessage("Permission denied. Check Firestore rules for authenticated users.", "error");
        return;
      }

      showMessage("Unable to load students from Firestore.", "error");
    }
  );
}

function restoreSubmitButton(button, label) {
  if (!button) {
    return;
  }

  button.disabled = false;
  button.textContent = label;
}

function normalizeStudentId(studentId) {
  return String(studentId ?? "").trim().toLowerCase();
}

function makeStudentDocumentId(userUid, normalizedStudentId) {
  return `student-${encodeURIComponent(userUid)}-${encodeURIComponent(normalizedStudentId)}`;
}
function getFormValue(formData, key) {
  const value = formData.get(key);
  return String(value ?? "").trim();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}


