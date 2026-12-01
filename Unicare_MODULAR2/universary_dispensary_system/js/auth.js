const API_BASE_URL = (location.port === "8080" ? location.origin : "http://localhost:8080") + "/api";

document.addEventListener("DOMContentLoaded", () => {
    const showMessage = (element, text, type = "error") => {
        element.textContent = text;
        element.className = `message ${type}`;
    };

    async function requestJson(path, options = {}) {
        let response;
        try {
            response = await fetch(`${API_BASE_URL}${path}`, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...options.headers
                }
            });
        } catch {
            throw new Error("Cannot reach the backend. Start the Spring Boot server at http://localhost:8080 and try again.");
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.message || `Request failed (${response.status}).`);
        }
        return data;
    }

    const registrationForm = document.getElementById("registrationForm");
    if (registrationForm) {
        registrationForm.addEventListener("submit", async event => {
            event.preventDefault();
            const message = document.getElementById("registrationMessage");
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (password.length < 8) {
                showMessage(message, "Password must contain at least 8 characters.");
                return;
            }
            if (password !== confirmPassword) {
                showMessage(message, "Your passwords do not match.");
                return;
            }

            const account = {
                fullName: document.getElementById("fullName").value.trim(),
                studentNumber: document.getElementById("studentNumber").value.trim(),
                email: document.getElementById("email").value.trim().toLowerCase(),
                phone: document.getElementById("phone").value.trim(),
                course: document.getElementById("course").value.trim(),
                yearOfStudy: document.getElementById("yearOfStudy").value,
                password,
                confirmPassword,
                agreeTerms: document.getElementById("agreeTerms").checked
            };

            const submitButton = registrationForm.querySelector("button[type='submit']");
            submitButton.disabled = true;
            showMessage(message, "Creating your account…", "info");
            try {
                await requestJson("/students/register", {
                    method: "POST",
                    body: JSON.stringify(account)
                });
                registrationForm.reset();
                showMessage(message, "Account created. You can now sign in.", "success");
            } catch (error) {
                showMessage(message, error.message);
            } finally {
                submitButton.disabled = false;
            }
        });
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        const U = window.UniCare;
        let accountType = "student";
        const tabs = document.querySelectorAll("[data-account-type]");
        const subtitle = document.getElementById("loginSubtitle");
        const registerLink = document.getElementById("registerLine");
        const hints = { student: "Sign in to your student account.", staff: "Dispensary staff sign in.", admin: "System administrator sign in." };
        tabs.forEach(tab => tab.addEventListener("click", () => {
            accountType = tab.dataset.accountType;
            tabs.forEach(t => { t.classList.toggle("active", t === tab); t.setAttribute("aria-pressed", t === tab); });
            if (subtitle) subtitle.textContent = hints[accountType];
            if (registerLink) registerLink.hidden = accountType !== "student"; // staff/admin accounts are created by an administrator
        }));

        loginForm.addEventListener("submit", async event => {
            event.preventDefault();
            const message = document.getElementById("loginMessage");
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value;
            const submitButton = loginForm.querySelector("button[type='submit']");

            submitButton.disabled = true;
            showMessage(message, "Signing in…", "info");
            try {
                const user = await requestJson("/auth/login", {
                    method: "POST",
                    credentials: "include",
                    body: JSON.stringify({ email, password, accountType })
                });
                // The server now holds the session in an HttpOnly cookie. Nothing secret is stored in the browser.
                U.setSession(user);
                await U.refreshCsrf();
                showMessage(message, "Login successful.", "success");
                window.location.href = U.root + U.homeFor[String(user.role).toLowerCase()];
            } catch (error) {
                showMessage(message, error.message);
            } finally {
                submitButton.disabled = false;
            }
        });
    }
});