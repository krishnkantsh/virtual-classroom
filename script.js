
/* =================================
   EDUCONNECT AUTHENTICATION
================================= */

const authPage = document.getElementById("authPage");
const appShell = document.getElementById("appShell");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const authMessage = document.getElementById("authMessage");


/* =================================
   SWITCH LOGIN AND REGISTER
================================= */

function showLogin() {

    loginForm.hidden = false;
    registerForm.hidden = true;

    loginTab.classList.add("active");
    registerTab.classList.remove("active");

    authMessage.textContent = "";
}

function showRegister() {

    loginForm.hidden = true;
    registerForm.hidden = false;

    registerTab.classList.add("active");
    loginTab.classList.remove("active");

    authMessage.textContent = "";
}

loginTab.addEventListener("click", showLogin);
registerTab.addEventListener("click", showRegister);

document.getElementById("goRegister")
    .addEventListener("click", showRegister);

document.getElementById("goLogin")
    .addEventListener("click", showLogin);


/* =================================
   PASSWORD HASHING
================================= */

async function hashPassword(password) {

    const encodedPassword = new TextEncoder().encode(password);

    const hash = await crypto.subtle.digest(
        "SHA-256",
        encodedPassword
    );

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}


/* =================================
   REGISTER NEW USER
================================= */

registerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("registerName")
        .value.trim();

    const email = document.getElementById("registerEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("registerPassword")
        .value;

    const confirmPassword = document.getElementById("confirmPassword")
        .value;

    if (password !== confirmPassword) {

        authMessage.textContent = "Passwords do not match!";
        return;
    }

    if (password.length < 6) {

        authMessage.textContent = "Password must contain at least 6 characters.";
        return;
    }

    const users = JSON.parse(
        localStorage.getItem("eduUsers") || "[]"
    );

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {

        authMessage.textContent = "Email already registered. Please login.";
        return;
    }

    try {

        const passwordHash = await hashPassword(password);

        const newUser = {
            name: name,
            email: email,
            passwordHash: passwordHash
        };

        users.push(newUser);

        localStorage.setItem(
            "eduUsers",
            JSON.stringify(users)
        );

        authMessage.textContent =
            "Account created successfully! Please login.";

        registerForm.reset();

        showLogin();

        authMessage.textContent =
            "Registration successful! Login now.";

    } catch (error) {

        authMessage.textContent =
            "Registration failed. Please use localhost.";

    }

});


/* =================================
   LOGIN USER
================================= */

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("loginPassword")
        .value;

    const users = JSON.parse(
        localStorage.getItem("eduUsers") || "[]"
    );

    try {

        const passwordHash = await hashPassword(password);

        const user = users.find(function(item) {

            return item.email === email &&
                   item.passwordHash === passwordHash;

        });

        if (!user) {

            authMessage.textContent =
                "Invalid email or password!";

            return;
        }

        const currentUser = {
            name: user.name,
            email: user.email
        };

        sessionStorage.setItem(
            "eduCurrentUser",
            JSON.stringify(currentUser)
        );

        loginForm.reset();

        showDashboard(currentUser);

    } catch (error) {

        authMessage.textContent =
            "Login failed. Please use localhost.";

    }

});


/* =================================
   SHOW DASHBOARD
================================= */

function showDashboard(user) {

    authPage.hidden = true;
    appShell.hidden = false;

    document.getElementById("headerName").textContent =
        user.name;

    document.getElementById("headerAvatar").textContent =
        user.name.charAt(0).toUpperCase();

    document.getElementById("profileName").textContent =
        user.name;

    document.getElementById("profileEmail").textContent =
        user.email;

    document.getElementById("detailName").textContent =
        user.name;

    document.getElementById("detailEmail").textContent =
        user.email;

    document.getElementById("profileAvatar").textContent =
        user.name.charAt(0).toUpperCase();

    loadTasks();
    updateTaskCounts();
}


/* =================================
   LOGOUT
================================= */

document.getElementById("logoutBtn")
    .addEventListener("click", function() {

        sessionStorage.removeItem("eduCurrentUser");

        appShell.hidden = true;
        authPage.hidden = false;

        showLogin();

        loginForm.reset();
        registerForm.reset();

        authMessage.textContent = "You have logged out.";

    });


/* =================================
   CHECK LOGIN SESSION
================================= */

const savedUser = sessionStorage.getItem("eduCurrentUser");

if (savedUser) {

    try {

        const user = JSON.parse(savedUser);

        if (user.name && user.email) {
            showDashboard(user);
        } else {
            sessionStorage.removeItem("eduCurrentUser");
        }

    } catch (error) {

        sessionStorage.removeItem("eduCurrentUser");

    }
}


/* =================================
   DASHBOARD NAVIGATION
================================= */

const navLinks = document.querySelectorAll(".nav-link");

const pages = document.querySelectorAll(".page");

const pageTitle = document.getElementById("pageTitle");

function openPage(pageId) {

    pages.forEach(page => {

        page.classList.remove("active");

    });

    navLinks.forEach(link => {

        link.classList.remove("active");

    });

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    const selectedLink = document.querySelector(
        `.nav-link[data-page="${pageId}"]`
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
        pageTitle.textContent = selectedLink.textContent.trim();
    }
}

navLinks.forEach(link => {

    link.addEventListener("click", function() {

        const pageId = this.dataset.page;

        openPage(pageId);

    });

});


/* =================================
   DASHBOARD QUICK NAVIGATION
================================= */

document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", function() {

        openPage(this.dataset.go);

    });

});


/* =================================
   COURSE SEARCH
================================= */

const courseSearch = document.getElementById("courseSearch");

courseSearch.addEventListener("input", function() {

    const searchValue = this.value.toLowerCase();

    const courses = document.querySelectorAll(".course-card");

    courses.forEach(course => {

        const courseName = course.dataset.search;

        if (courseName.includes(searchValue)) {

            course.style.display = "block";

        } else {

            course.style.display = "none";

        }

    });

});


/* =================================
   COURSE BUTTONS
================================= */

document.querySelectorAll(".course-btn").forEach(button => {

    button.addEventListener("click", function() {

        const courseName = this.closest(".course-card")
            .querySelector("h3").textContent;

        alert("Welcome to " + courseName + " classroom!");

    });

});


/* =================================
   ASSIGNMENT MANAGEMENT
================================= */

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

function getTaskKey() {

    const user = JSON.parse(
        sessionStorage.getItem("eduCurrentUser")
    );

    return "eduTasks_" + user.email;

}

function loadTasks() {

    taskList.innerHTML = "";

    const tasks = JSON.parse(
        localStorage.getItem(getTaskKey()) || "[]"
    );

    tasks.forEach(task => {

        createTaskElement(task);

    });

    updateTaskCounts();
}

function saveTasks() {

    const tasks = [];

    document.querySelectorAll(".task-item").forEach(item => {

        tasks.push({

            text: item.querySelector(".task-text").textContent,

            completed: item.classList.contains("done")

        });

    });

    localStorage.setItem(
        getTaskKey(),
        JSON.stringify(tasks)
    );

    updateTaskCounts();
}

function createTaskElement(task) {

    const item = document.createElement("div");

    item.className = "task-item";

    if (task.completed) {
        item.classList.add("done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-task";
    deleteButton.textContent = "Delete";

    checkbox.addEventListener("change", function() {

        item.classList.toggle("done", checkbox.checked);

        saveTasks();

    });

    deleteButton.addEventListener("click", function() {

        item.remove();

        saveTasks();

    });

    item.append(checkbox, taskText, deleteButton);

    taskList.appendChild(item);

}

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") return;

    createTaskElement({

        text: taskText,
        completed: false

    });

    saveTasks();

    taskInput.value = "";

});


/* =================================
   UPDATE ASSIGNMENT COUNTS
================================= */

function updateTaskCounts() {

    if (!sessionStorage.getItem("eduCurrentUser")) return;

    const tasks = JSON.parse(
        localStorage.getItem(getTaskKey()) || "[]"
    );

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = tasks.length - completed;

    document.getElementById("pendingCount").textContent =
        pending;

    document.getElementById("completedCount").textContent =
        completed;

}


/* =================================
   DARK MODE
================================= */

const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀️";

    } else {

        themeBtn.textContent = "🌙";

    }

});


/* =================================
   EDIT PROFILE
================================= */

document.getElementById("editProfileBtn")
    .addEventListener("click", function() {

        const user = JSON.parse(
            sessionStorage.getItem("eduCurrentUser")
        );

        const newName = prompt(
            "Enter your new name:",
            user.name
        );

        if (!newName || !newName.trim()) return;

        user.name = newName.trim();

        sessionStorage.setItem(
            "eduCurrentUser",
            JSON.stringify(user)
        );

        const users = JSON.parse(
            localStorage.getItem("eduUsers") || "[]"
        );

        const userIndex = users.findIndex(
            item => item.email === user.email
        );

        if (userIndex !== -1) {

            users[userIndex].name = user.name;

            localStorage.setItem(
                "eduUsers",
                JSON.stringify(users)
            );

        }

        showDashboard(user);

    });
