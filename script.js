const fileInput = document.getElementById("fileInput");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const filterSelect = document.getElementById("filterSelect");
const courseList = document.getElementById("course-list");
const detailsPanel = document.getElementById("course-details");
const detailsContainer = document.getElementById("detailsContainer");
const closeDetails = document.getElementById("closeDetails");
const errorBox = document.getElementById("errorBox");

// Store loaded data
let courses = [];
let filteredCourses = [];

/*
Course class rewritten to match JSON structure.
JSON fields:
  id, title, department, level, credits, instructor, description, semester
*/
class Course {
    constructor(data) {
        this.code = data.id;
        this.title = data.title;
        this.description = data.description;
        this.department = data.department;    // replaces "category"
        this.semester = data.semester;        // replaces "posted"
        this.instructor = data.instructor;
        this.credits = data.credits;
        this.level = data.level;
    }

    // Sort semester
    getSemesterIndex() {
        const termOrder = { "Winter": 1, "Spring": 2, "Summer": 3, "Fall": 4 };
        const [term, year] = this.semester.split(" ");
        return parseInt(year) * 10 + termOrder[term];
    }

    // Creates the HTML for the details panel
    getDetailsHTML() {
        return `
            <h3>${this.code}: ${this.title}</h3>
            <p><strong>Department:</strong> ${this.department}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Credits:</strong> ${this.credits}</p>
            <p><strong>Level:</strong> ${this.level}</p>
            <p>${this.description}</p>
        `;
    }
}

/*
Loads JSON file using FileReader, converts entries to Course objects,
and updates the filter dropdown and course list.
*/
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const json = JSON.parse(reader.result);

            // Build course objects from JSON
            courses = json.map(c => new Course(c));
            filteredCourses = [...courses];

            populateFilters();
            renderCourses();

        } catch (e) {
            showError("Invalid or malformed JSON file.");
        }
    };

    reader.readAsText(file);
});

/*
Builds the filter dropdown using unique department names.
This replaces the earlier version that used "category".
*/
function populateFilters() {
    const departments = [...new Set(courses.map(c => c.department))];

    filterSelect.innerHTML = `<option value="all">All</option>`;
    departments.forEach(dep => {
        const opt = document.createElement("option");
        opt.value = dep;
        opt.textContent = dep;
        filterSelect.appendChild(opt);
    });
}

/*
Applies text search (code/title/description) and department filter together.
Runs before sorting so the list always updates correctly.
*/
function applyFilters() {
    const text = searchInput.value.toLowerCase();
    const depFilter = filterSelect.value;

    filteredCourses = courses.filter(course => {
        const matchesText =
            course.title.toLowerCase().includes(text) ||
            course.description.toLowerCase().includes(text) ||
            course.code.toLowerCase().includes(text);

        const matchesDepartment =
            depFilter === "all" || course.department === depFilter;

        return matchesText && matchesDepartment;
    });

    applySort();
}

/*
Sorts the filtered list based on the user's selection.
Options: alphabetically, department, semester (normalized).
*/
function applySort() {
    const value = sortSelect.value;

    if (value === "title") {
        filteredCourses.sort((a, b) => a.title.localeCompare(b.title));
    }

    if (value === "category") {
        filteredCourses.sort((a, b) => a.department.localeCompare(b.department));
    }

    if (value === "posted") {
        filteredCourses.sort((a, b) => a.getSemesterIndex() - b.getSemesterIndex());
    }

    renderCourses();
}

/*
Displays the course list. Each card is clickable and opens the details panel.
*/
function renderCourses() {
    courseList.innerHTML = "";

    if (filteredCourses.length === 0) {
        courseList.innerHTML = `<p class="placeholder">No courses found.</p>`;
        return;
    }

    filteredCourses.forEach(course => {
        const card = document.createElement("div");
        card.classList.add("course-card");

        // Updated to show real fields: code, title, department, semester
        card.innerHTML = `
            <div class="course-title">${course.code}: ${course.title}</div>
            <div class="course-meta">${course.department} • ${course.semester}</div>
        `;

        card.addEventListener("click", () => showDetails(course));
        courseList.appendChild(card);
    });
}

/* Shows details panel with full course info */
function showDetails(course) {
    detailsContainer.innerHTML = course.getDetailsHTML();
    detailsPanel.classList.remove("hidden");
}

/* Hides details panel */
closeDetails.addEventListener("click", () => {
    detailsPanel.classList.add("hidden");
});

/* Displays error messages briefly in the corner */
function showError(msg) {
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");

    setTimeout(() => {
        errorBox.classList.add("hidden");
    }, 3000);
}

// Listen for search/filter/sort operations
searchInput.addEventListener("input", applyFilters);
filterSelect.addEventListener("change", applyFilters);
sortSelect.addEventListener("change", applySort);