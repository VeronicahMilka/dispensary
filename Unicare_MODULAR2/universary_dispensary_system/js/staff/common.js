/* Shared by every staff page: role guard, page setup (name, date, logout),
   sidebar notification counts and small helper functions. */
window.Staff = (function () {
    const U = window.UniCare;
    const session = U.requireRole("staff");
    if (!session) return null;

    const el = id => document.getElementById(id);
    U.initShell(session, "Staff");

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

    // Coloured status label, e.g. Pending, Confirmed, Active.
    function badge(status) {
        const s = document.createElement("span");
        s.className = "badge " + String(status).toLowerCase().replace(/ /g, "-");
        s.textContent = status;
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

    const isOpen = a => ["Pending", "Reschedule Requested"].includes(a.status);
    const when = a => (a.date || "No date") + " " + U.fmtTime(a.time);

    // Sidebar counters: pending appointments and open messages.
    async function refreshDots() {
        try {
            const [appts, msgs] = await Promise.all([
                U.apiRequest("/staff/appointments"),
                U.apiRequest("/staff/messages")
            ]);
            const set = (id, n) => {
                const dot = el(id);
                if (dot) { dot.textContent = n; dot.hidden = !n; }
            };
            set("navPending", appts.filter(isOpen).length);
            set("navMessages", msgs.filter(m => m.status === "Open").length);
        } catch {
            /* each page reports its own loading errors */
        }
    }
    refreshDots();

    return { U, session, el, feedback, button, badge, emptyRow, isOpen, when, refreshDots };
})();