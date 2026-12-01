
// =====================================
// AQUABILL ACCOUNT AND LOGIN SYSTEM
// =====================================

// Demo prototype only.
// Passwords are stored in browser storage,
// so this is NOT secure real-world authentication.

const STORAGE_KEY = "aquaBillAccounts";

// Get registered accounts
function getAccounts() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

// Save accounts
function saveAccounts(accounts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

// =====================================
// ADMINISTRATOR ACCOUNT SETUP
// =====================================

const adminSetupForm = document.getElementById("adminSetupForm");

if (adminSetupForm) {

    const existingAccounts = getAccounts();

    if (existingAccounts.some(account => account.role === "admin")) {
        document.getElementById("message").textContent =
            "An administrator account already exists.";
        adminSetupForm.querySelector("button").disabled = true;
    }

    adminSetupForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("adminName").value.trim();
        const username = document.getElementById("adminUsername").value.trim();
        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("message");

        const accounts = getAccounts();

        if (accounts.some(account => account.role === "admin")) {
            message.textContent = "An administrator already exists.";
            return;
        }

        if (password.length < 8) {
            message.textContent = "Password must contain at least 8 characters.";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        if (accounts.some(account =>
            account.username.toLowerCase() === username.toLowerCase()
        )) {
            message.textContent = "This username is already registered.";
            return;
        }

        const adminAccount = {
            id: "USER" + Date.now(),
            name: name,
            username: username,
            email: email,
            password: password,
            role: "admin",
            status: "Active",
            createdAt: new Date().toISOString()
        };

        accounts.push(adminAccount);
        saveAccounts(accounts);

        message.style.color = "green";
        message.textContent = "Administrator account created successfully!";

        adminSetupForm.reset();

        setTimeout(function() {
            window.location.href = "login.html";
        }, 1500);
    });
}

// =====================================
// LOGIN SYSTEM
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const togglePassword = document.getElementById("togglePassword");
    const errorMessage = document.getElementById("errorMessage");

    if (togglePassword) {
        togglePassword.addEventListener("click", function() {
            if (passwordInput.type === "password") {
                passwordInput.type = "text";
                togglePassword.textContent = "Hide";
            } else {
                passwordInput.type = "password";
                togglePassword.textContent = "Show";
            }
        });
    }

    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        const accounts = getAccounts();

        const account = accounts.find(function(item) {
            return item.username.toLowerCase() === username.toLowerCase()
                && item.password === password
                && item.status === "Active";
        });

        if (account) {
            sessionStorage.setItem("aquaBillLoggedIn", "true");
            sessionStorage.setItem("aquaBillUsername", account.username);
            sessionStorage.setItem("aquaBillUserRole", account.role);
            sessionStorage.setItem("aquaBillUserId", account.id);

            window.location.href = "index.html";
        } else {
            errorMessage.style.display = "block";
            errorMessage.textContent =
                "Invalid username or password, or account is inactive.";

            passwordInput.value = "";
            passwordInput.focus();
        }
    });
}



// =====================================
// AQUABILL EMPLOYEE MANAGEMENT
// =====================================

const employeeForm = document.getElementById("employeeForm");

if (employeeForm) {

    const employeeTableBody =
        document.getElementById("employeeTableBody");

    const employeeMessage =
        document.getElementById("employeeMessage");

    // Check whether the logged-in user is an administrator
    function isAdministrator() {
        return sessionStorage.getItem("aquaBillLoggedIn") === "true" &&
               sessionStorage.getItem("aquaBillUserRole") === "admin";
    }

    // Display registered employee accounts
    function displayEmployees() {

        const accounts = getAccounts();

        const employees = accounts.filter(function(account) {
            return account.role === "employee";
        });

        employeeTableBody.innerHTML = "";

        if (employees.length === 0) {
            employeeTableBody.innerHTML = `
                <tr>
                    <td colspan="5">No employees registered yet.</td>
                </tr>
            `;
            return;
        }

        employees.forEach(function(employee) {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(employee.name)}</td>
                <td>${escapeHTML(employee.username)}</td>
                <td>${escapeHTML(employee.email)}</td>
                <td>${escapeHTML(employee.status)}</td>
                <td>
                    <button type="button"
                        class="employee-status-btn"
                        data-id="${escapeHTML(employee.id)}">
                        ${employee.status === "Active" ? "Deactivate" : "Activate"}
                    </button>

                    <button type="button"
                        class="employee-delete-btn"
                        data-id="${escapeHTML(employee.id)}">
                        Delete
                    </button>
                </td>
            `;

            employeeTableBody.appendChild(row);
        });
    }

    // Protect employee management
    if (!isAdministrator()) {

        employeeForm.hidden = true;

        employeeMessage.textContent =
            "Access denied. Only administrators can manage employees.";

        employeeTableBody.innerHTML = `
            <tr>
                <td colspan="5">Administrator access required.</td>
            </tr>
        `;

    } else {

        // Create employee account
        employeeForm.addEventListener("submit", function(event) {

            event.preventDefault();

            const name =
                document.getElementById("employeeName").value.trim();

            const username =
                document.getElementById("employeeUsername").value.trim();

            const email =
                document.getElementById("employeeEmail").value.trim();

            const password =
                document.getElementById("employeePassword").value;

            const accounts = getAccounts();

            if (password.length < 8) {
                employeeMessage.textContent =
                    "Password must contain at least 8 characters.";
                return;
            }

            const usernameExists = accounts.some(function(account) {
                return account.username.toLowerCase() === username.toLowerCase();
            });

            if (usernameExists) {
                employeeMessage.textContent =
                    "This username is already registered.";
                return;
            }

            const newEmployee = {
                id: "USER" + Date.now(),
                name: name,
                username: username,
                email: email,
                password: password,
                role: "employee",
                status: "Active",
                createdAt: new Date().toISOString()
            };

            accounts.push(newEmployee);
            saveAccounts(accounts);

            employeeForm.reset();

            employeeMessage.style.color = "green";
            employeeMessage.textContent =
                "Employee account created successfully!";

            displayEmployees();
        });

        // Activate or deactivate employee accounts
        employeeTableBody.addEventListener("click", function(event) {

            const statusButton =
                event.target.closest(".employee-status-btn");

            const deleteButton =
                event.target.closest(".employee-delete-btn");

            const accounts = getAccounts();

            if (statusButton) {

                const employee = accounts.find(function(account) {
                    return account.id === statusButton.dataset.id &&
                           account.role === "employee";
                });

                if (employee) {

                    employee.status =
                        employee.status === "Active" ? "Inactive" : "Active";

                    saveAccounts(accounts);
                    displayEmployees();
                }
            }

            // Delete employee account
            if (deleteButton) {

                const confirmed = confirm(
                    "Are you sure you want to delete this employee account?"
                );

                if (!confirmed) return;

                const updatedAccounts = accounts.filter(function(account) {
                    return account.id !== deleteButton.dataset.id ||
                           account.role !== "employee";
                });

                saveAccounts(updatedAccounts);
                displayEmployees();
            }
        });

        displayEmployees();
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}
