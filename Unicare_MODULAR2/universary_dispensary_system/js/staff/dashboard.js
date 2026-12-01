/* Staff dashboard: summary numbers, two charts and the list of requests needing attention. */
document.addEventListener("DOMContentLoaded", async () => {
    const S = window.Staff;
    if (!S) return;
    const { U, el } = S;

    // Counts how many items share each value of a field, e.g. status.
    const count = (list, key) =>
        list.reduce((totals, item) => {
            totals[item[key]] = (totals[item[key]] || 0) + 1;
            return totals;
        }, {});

    try {
        const [appts, msgs, students] = await Promise.all([
            U.apiRequest("/staff/appointments"),
            U.apiRequest("/staff/messages"),
            U.apiRequest("/staff/students")
        ]);

        const today = U.today();
        el("statPending").textContent = appts.filter(S.isOpen).length;
        el("statToday").textContent = appts.filter(a => a.date === today && a.status !== "Cancelled").length;
        el("statMessages").textContent = msgs.filter(m => m.status === "Open").length;
        el("statStudents").textContent = students.length;

        U.donutChart(el("chartStatus"), count(appts, "status"));
        U.barChart(el("chartService"), count(appts, "service"));

        const rows = appts.filter(S.isOpen).slice(0, 6);
        const body = el("attentionRows");
        if (!rows.length) {
            S.emptyRow(body, 4, "Nothing is waiting. You are all caught up.");
            return;
        }

        body.replaceChildren();
        rows.forEach(a => {
            const row = body.insertRow();
            row.insertCell().textContent = (a.studentName || "Student") + " (" + (a.studentNumber || "") + ")";
            row.insertCell().textContent = a.service;
            row.insertCell().textContent = S.when(a);
            row.insertCell().append(S.badge(a.status));
        });
    } catch (error) {
        S.feedback(error.message, "error");
    }
});