/* Admin reports page: aggregate charts and totals (no individual records). */
document.addEventListener("DOMContentLoaded", async () => {
    const A = window.Admin;
    if (!A) return;
    const { U, el } = A;

    try {
        const summary = await U.apiRequest("/admin/summary");

        U.barChart(el("chartMonth"), summary.appointmentsByMonth);
        U.barChart(el("chartService"), summary.appointmentsByService);
        U.donutChart(el("chartWellbeing"), summary.screeningWellbeing);
        U.donutChart(el("chartRx"), summary.prescriptionsByStatus);
        U.donutChart(el("chartMsg"), summary.messagesByStatus);

        el("rScreenings").textContent = summary.screenings;
        el("rRx").textContent = summary.prescriptions;
        el("rMsg").textContent = summary.messages;
    } catch (error) {
        A.feedback(error.message, "error");
    }
});