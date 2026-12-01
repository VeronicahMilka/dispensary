/* UniCare shared client helpers.
 * AUTHENTICATION IS HANDLED BY THE SERVER (HttpOnly session cookie).
 * The profile kept in sessionStorage is only a display cache (name, role) so pages can paint quickly;
 * the backend re-checks the role on every request, and requireRole() re-verifies with /api/auth/me.
 */
window.UniCare = window.UniCare || {};
(function (U) {
    // Site root, derived from where this script was loaded (works from pages/, pages/staff/, pages/admin/).
    const script = document.currentScript;
    U.root = script ? script.src.replace(/js\/main\.js(\?.*)?$/, "") : "../";
    U.apiBaseUrl = (location.port === "8080" ? location.origin : "http://localhost:8080") + "/api";
    U.homeFor = { student: "pages/dashboard.html", staff: "pages/staff/staff-dashboard.html", admin: "pages/admin/admin-dashboard.html" };

    const CSRF_KEY = "unicareCsrf", PROFILE_KEY = "unicareProfile";

    U.session = function () {
        try { return JSON.parse(sessionStorage.getItem(PROFILE_KEY) || "null"); } catch { return null; }
    };
    U.setSession = function (user) {
        sessionStorage.setItem(PROFILE_KEY, JSON.stringify({
            id: user.id, name: user.fullName, email: user.email, role: String(user.role).toLowerCase(),
            studentNumber: user.studentNumber || "", phone: user.phone || "", course: user.course || "", yearOfStudy: user.yearOfStudy || ""
        }));
    };
    U.clearSession = function () {
        sessionStorage.removeItem(PROFILE_KEY); sessionStorage.removeItem(CSRF_KEY);
        localStorage.removeItem("dispensarySession"); localStorage.removeItem("dispensaryUsers");
    };

    async function csrfToken(force) {
        let cached = sessionStorage.getItem(CSRF_KEY);
        if (cached && !force) return JSON.parse(cached);
        const r = await fetch(U.apiBaseUrl + "/auth/csrf", { credentials: "include" });
        const data = await r.json();
        sessionStorage.setItem(CSRF_KEY, JSON.stringify(data));
        return data;
    }
    U.refreshCsrf = () => csrfToken(true);

    U.apiRequest = async function (path, options = {}) {
        const method = (options.method || "GET").toUpperCase();
        const headers = { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers };
        const unsafe = method !== "GET" && method !== "HEAD";
        const isLogin = /^\/(auth|students)\/(login|register)$/.test(path);
        if (unsafe && !isLogin) {
            try { const t = await csrfToken(); headers[t.headerName] = t.token; } catch { /* surfaced below */ }
        }
        let response;
        try {
            response = await fetch(U.apiBaseUrl + path, { ...options, method, headers, credentials: "include" });
        } catch {
            throw new Error("Cannot reach the server. Make sure the Spring Boot backend is running on port 8080.");
        }
        const data = response.status === 204 ? null : await response.json().catch(() => ({}));
        if (response.status === 401 && !isLogin) {
            U.clearSession();
            window.location.href = U.root + "index.html";
            throw new Error("Your session has ended. Please sign in again.");
        }
        if (response.status === 403 && unsafe) await csrfToken(true).catch(() => {});
        if (!response.ok) throw new Error(data?.message || `Request failed (${response.status}).`);
        return data;
    };

    /* Guards a page for one role. Returns the cached profile synchronously (for painting),
       and verifies with the server in the background; a wrong or expired session is sent to login. */
    U.requireRole = function (role) {
        const session = U.session();
        if (!session || session.role !== role) { window.location.href = U.root + "index.html"; return null; }
        U.apiRequest("/auth/me").then(me => {
            if (String(me.role).toLowerCase() !== role) { U.clearSession(); window.location.href = U.root + "index.html"; }
        }).catch(() => {});
        U.startIdleTimer();
        return session;
    };

    U.logout = async function () {
        try { await U.apiRequest("/auth/logout", { method: "POST" }); } catch { /* ignore */ }
        U.clearSession();
        window.location.href = U.root + "index.html";
    };

    // Automatic logout after 15 minutes without interaction (the server also expires the session).
    U.startIdleTimer = function () {
        if (U._idle) return;
        const LIMIT = 15 * 60 * 1000;
        const reset = () => { clearTimeout(U._idle); U._idle = setTimeout(U.logout, LIMIT); };
        ["click", "keydown", "mousemove", "touchstart"].forEach(e => window.addEventListener(e, reset, { passive: true }));
        reset();
    };

    U.text = function (v) { return v == null || v === "" ? "—" : String(v); };
    U.fmtTime = function (t) { return String(t || "").slice(0, 5); };
    U.today = function () {
        const n = new Date();
        return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
    };

    /* Fills the shared topbar/sidebar items present on every dashboard page. */
    U.initShell = function (session, accountLabel) {
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
        set("profileName", session.name || accountLabel);
        set("profileInitial", (session.name || accountLabel).trim().charAt(0).toUpperCase());
        const d = document.getElementById("todayLabel") || document.getElementById("currentDate");
        if (d) d.textContent = new Date().toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        const out = document.getElementById("logoutButton");
        if (out) out.addEventListener("click", e => { e.preventDefault(); U.logout(); });
    };
})(window.UniCare);