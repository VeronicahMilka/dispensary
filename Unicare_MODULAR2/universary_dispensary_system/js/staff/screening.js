/* Staff screenings page: list of submitted health screening forms.
   Opening this list is recorded in the audit log by the backend. */
document.addEventListener("DOMContentLoaded", async () => {
    const S = window.Staff;
    if (!S) return;
    const { U, el } = S;
    const tbody = el("screeningRows");

    try {
        const rows = await U.apiRequest("/staff/screenings");

        if (!rows.length) {
            S.emptyRow(tbody, 6, "No screening forms submitted.");
            return;
        }

        tbody.replaceChildren();
        rows.forEach(s => {
            const row = tbody.insertRow();
            row.insertCell().textContent = (s.studentName || "Student") + " (" + (s.studentNumber || "") + ")";
            row.insertCell().textContent = U.text(s.date);
            row.insertCell().append(S.badge(s.wellbeing));
            row.insertCell().textContent = U.text(s.allergies);
            row.insertCell().textContent = U.text(s.conditions);
            row.insertCell().textContent = U.text(s.symptoms);
        });
    } catch (error) {
        S.feedback(error.message, "error");
    }
});