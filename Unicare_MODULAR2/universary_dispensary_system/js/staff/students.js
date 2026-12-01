/* Staff students page: searchable directory (contact and programme details only). */
document.addEventListener("DOMContentLoaded", async () => {
    const S = window.Staff;
    if (!S) return;
    const { U, el } = S;
    let students = [];

    function render() {
        const query = el("studentSearch").value.trim().toLowerCase();
        const tbody = el("studentRows");

        const rows = students.filter(s =>
            [s.name, s.studentNumber, s.email].some(v => String(v || "").toLowerCase().includes(query))
        );

        if (!rows.length) {
            S.emptyRow(tbody, 6, "No matching students.");
            return;
        }

        tbody.replaceChildren();
        rows.forEach(s => {
            const row = tbody.insertRow();
            [s.name, s.studentNumber, s.email, s.phone, s.course, s.yearOfStudy].forEach(value => {
                row.insertCell().textContent = U.text(value);
            });
        });
    }

    try {
        students = await U.apiRequest("/staff/students");
        render();
    } catch (error) {
        S.feedback(error.message, "error");
    }

    el("studentSearch").addEventListener("input", render);
});