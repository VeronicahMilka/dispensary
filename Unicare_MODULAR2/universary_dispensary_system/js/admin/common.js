/* Shared by every admin page: role guard, page setup (name, date, logout) and helper functions. */
window.Admin = (function () {
    const U = window.UniCare;
    const session = U.requireRole("admin");
    if (!session) return null;

    const el = id => document.getElementById(id);
    U.initShell(session, "Admin");

    // Shows a message in the feedback paragraph (type: "success" or "error").
    function feedback(text, type = "success", id = "pageFeedback") {
        const box = el(id);
        if (!box) return;
        box.textContent = text;
        box.className = "message " + type;
    }

    // Small action button used inside tables.
    function button(label, handler) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "table-action";
        b.textContent = label;
        b.addEventListener("click", handler);
        return b;
    }

    // Coloured status label. The second argument sets the colour class (e.g. "active", "disabled").
    function badge(text, cssClass) {
        const s = document.createElement("span");
        s.className = "badge " + (cssClass || String(text).toLowerCase().replace(/ /g, "-"));
        s.textContent = text;
        return s;
    }

    // Fills a table body with one full-width message row.
    function emptyRow(tbody, cols, text) {
        tbody.replaceChildren();
        const cell = tbody.insertRow().insertCell();
        cell.colSpan = cols;
        cell.className = "empty-state";
        cell.textContent = text;
    }

    const date = iso => (iso ? new Date(iso).toLocaleString("en-KE") : "None");

    return { U, session, el, feedback, button, badge, emptyRow, date };
})();