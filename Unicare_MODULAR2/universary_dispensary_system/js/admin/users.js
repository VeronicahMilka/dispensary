/* Admin students page: searchable list of student accounts (no medical information). */
document.addEventListener("DOMContentLoaded", async () => {
    const A = window.Admin;
    if (!A) return;
    const { U, el } = A;
    let users = [];

    function render() {
        const query = el("userSearch").value.trim().toLowerCase();
        const tbody = el("userRows");

        const rows = users.filter(u =>
            [u.name, u.studentNumber, u.email].some(v => String(v || "").toLowerCase().includes(query))
        );

        if (!rows.length) {
            A.emptyRow(tbody, 7, "No matching students.");
            return;
        }

        tbody.replaceChildren();
        rows.forEach(u => {
            const row = tbody.insertRow();
            [u.name, u.studentNumber, u.email, u.phone, u.course, u.yearOfStudy].forEach(value => {
                row.insertCell().textContent = U.text(value);
            });
            row.insertCell().textContent = A.date(u.registeredAt);
        });
    }

    try {
        users = await U.apiRequest("/admin/students");
        render();
    } catch (error) {
        A.feedback(error.message, "error");
    }

    el("userSearch").addEventListener("input", render);
});