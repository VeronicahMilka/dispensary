/* Student dashboard: summary of the student's own appointments and prescriptions (from the backend). */
document.addEventListener("DOMContentLoaded", async () => {
    const U = window.UniCare, session = U.requireRole("student");
    if (!session) return;
    const el = id => document.getElementById(id);
    U.initShell(session, "Student");
    el("welcomeName").textContent = "Welcome back, " + (session.name || "").split(" ")[0] + "!";
    el("studentNumber").textContent = session.studentNumber || "Not available";
    el("studentCourse").textContent = session.course || "Not available";
    el("studentYear").textContent = session.yearOfStudy || "Not available";

    const table = el("appointmentTable");
    function emptyRow() {
        table.replaceChildren();
        const row = table.insertRow(), cell = row.insertCell();
        cell.colSpan = 5; cell.className = "empty-state";
        cell.textContent = "No appointments have been booked yet. Visit the Appointments section to make a booking.";
    }

    try {
        const [appointments, prescriptions] = await Promise.all([
            U.apiRequest("/appointments/my"), U.apiRequest("/medications/my")
        ]);
        const today = U.today();
        el("totalAppointments").textContent = appointments.length;
        el("upcomingAppointments").textContent = appointments.filter(a => a.date >= today && ["Pending", "Confirmed"].includes(a.status)).length;
        el("activePrescriptions").textContent = prescriptions.filter(p => p.status === "Active").length;

        const recent = appointments.slice(0, 5);
        if (!recent.length) { emptyRow(); return; }
        table.replaceChildren();
        recent.forEach(a => {
            const row = table.insertRow();
            row.insertCell().textContent = "APT-" + a.id;
            row.insertCell().textContent = a.service;
            row.insertCell().textContent = new Date(a.date + "T00:00:00").toLocaleDateString("en-KE");
            row.insertCell().textContent = U.fmtTime(a.time);
            const badge = document.createElement("span");
            badge.className = "badge " + a.status.toLowerCase().replace(/ /g, "-");
            badge.textContent = a.status;
            row.insertCell().append(badge);
        });
    } catch (error) {
        emptyRow();
        table.rows[0].cells[0].textContent = error.message;
    }
});