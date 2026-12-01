/* Admin audit log page: the latest 200 recorded events. */
document.addEventListener("DOMContentLoaded", async () => {
    const A = window.Admin;
    if (!A) return;
    const { U, el } = A;
    const tbody = el("auditRows");

    try {
        const rows = await U.apiRequest("/admin/audit");

        if (!rows.length) {
            A.emptyRow(tbody, 5, "No activity recorded yet.");
            return;
        }

        tbody.replaceChildren();
        rows.forEach(a => {
            const row = tbody.insertRow();
            [A.date(a.at), a.actor, a.role, a.action, U.text(a.detail)].forEach(value => {
                row.insertCell().textContent = value;
            });
        });
    } catch (error) {
        A.feedback(error.message, "error");
    }
});