/* Admin dashboard: summary numbers and two charts (counts only, no medical details). */
document.addEventListener("DOMContentLoaded", async () => {
    const A = window.Admin;
    if (!A) return;
    const { U, el } = A;

    try {
        const summary = await U.apiRequest("/admin/summary");

        el("sStudents").textContent = summary.students;
        el("sStaff").textContent = summary.activeStaff;
        el("sAppointments").textContent = summary.appointments;
        el("sToday").textContent = summary.appointmentsToday;

        U.barChart(el("chartMonth"), summary.appointmentsByMonth);
        U.donutChart(el("chartStatus"), summary.appointmentsByStatus);
    } catch (error) {
        A.feedback(error.message, "error");
    }
});