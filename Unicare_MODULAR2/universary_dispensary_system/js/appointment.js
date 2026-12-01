/* Student appointments: booking, listing, cancelling and reschedule requests via the backend API. */
document.addEventListener("DOMContentLoaded", async () => {
    const U = window.UniCare, session = U.requireRole("student");
    if (!session) return;
    const el = id => document.getElementById(id);
    U.initShell(session, "Student");

    let appointments = [];
    const feedback = (id, text, type = "error") => { el(id).textContent = text; el(id).className = `message ${type}`; };
    const isWeekend = iso => { const d = new Date(iso + "T00:00:00").getDay(); return d === 0 || d === 6; };
    el("appointmentDate").min = U.today();
    el("newAppointmentDate").min = U.today();

    function actionButton(label, handler) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "table-action"; b.textContent = label;
        b.addEventListener("click", handler);
        return b;
    }

    function renderStats() {
        el("totalBookings").textContent = appointments.length;
        el("pendingBookings").textContent = appointments.filter(a => a.status === "Pending").length;
        el("confirmedBookings").textContent = appointments.filter(a => a.status === "Confirmed").length;
    }

    function render() {
        const body = el("appointmentsTableBody"), filter = el("statusFilter").value;
        body.replaceChildren();
        const rows = appointments.filter(a => filter === "All" || a.status === filter);
        if (!rows.length) {
            const cell = body.insertRow().insertCell();
            cell.colSpan = 6; cell.className = "empty-state";
            cell.textContent = "No appointments to show. Book one using the form above.";
            return;
        }
        rows.forEach(a => {
            const row = body.insertRow();
            row.insertCell().textContent = "APT-" + a.id;
            row.insertCell().textContent = a.service;
            const dateCell = row.insertCell();
            dateCell.textContent = new Date(a.date + "T00:00:00").toLocaleDateString("en-KE");
            if (a.rescheduleRequest) dateCell.append(document.createElement("br"), `Requested: ${a.rescheduleRequest.requestedDate} ${U.fmtTime(a.rescheduleRequest.requestedTime)}`);
            row.insertCell().textContent = U.fmtTime(a.time);
            const badge = document.createElement("span");
            badge.className = "badge " + a.status.toLowerCase().replace(/ /g, "-");
            badge.textContent = a.status;
            row.insertCell().append(badge);
            const actions = row.insertCell();
            if (["Pending", "Confirmed", "Reschedule Declined"].includes(a.status)) {
                actions.append(actionButton("Reschedule", () => openModal(a)), actionButton("Cancel", () => cancel(a)));
            } else if (a.status === "Reschedule Requested") {
                actions.append(actionButton("Cancel", () => cancel(a)));
            } else actions.textContent = "—";
            if (a.staffNotes && a.reviewedBy) { /* staff notes are private to staff */ }
        });
    }

    async function load() {
        try { appointments = await U.apiRequest("/appointments/my"); renderStats(); render(); }
        catch (error) { feedback("appointmentMessage", error.message); }
    }

    async function cancel(a) {
        if (!confirm("Cancel this appointment?")) return;
        try { await U.apiRequest(`/appointments/${a.id}/cancel`, { method: "PATCH" }); feedback("appointmentMessage", "Appointment cancelled.", "success"); await load(); }
        catch (error) { feedback("appointmentMessage", error.message); }
    }

    const modal = el("rescheduleModal");
    function openModal(a) {
        el("rescheduleAppointmentId").value = a.id;
        el("newAppointmentDate").value = ""; el("newAppointmentTime").value = "";
        el("rescheduleMessage").textContent = "";
        modal.classList.add("active");
    }
    const closeModal = () => modal.classList.remove("active");
    el("closeModal").addEventListener("click", closeModal);
    modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

    el("appointmentForm").addEventListener("submit", async event => {
        event.preventDefault();
        const date = el("appointmentDate").value;
        if (isWeekend(date)) { feedback("appointmentMessage", "Appointments are available on weekdays only."); return; }
        const payload = {
            service: el("appointmentService").value, visitType: el("appointmentType").value,
            date, time: el("appointmentTime").value,
            reason: el("appointmentReason").value.trim(), notes: el("additionalNotes").value.trim()
        };
        try {
            await U.apiRequest("/appointments", { method: "POST", body: JSON.stringify(payload) });
            event.currentTarget.reset();
            feedback("appointmentMessage", "Appointment request sent. You'll see its status below once staff review it.", "success");
            await load();
        } catch (error) { feedback("appointmentMessage", error.message); }
    });

    el("rescheduleForm").addEventListener("submit", async event => {
        event.preventDefault();
        const date = el("newAppointmentDate").value;
        if (isWeekend(date)) { feedback("rescheduleMessage", "Appointments are available on weekdays only."); return; }
        try {
            await U.apiRequest(`/appointments/${el("rescheduleAppointmentId").value}/reschedule`, {
                method: "PATCH", body: JSON.stringify({ date, time: el("newAppointmentTime").value })
            });
            closeModal();
            feedback("appointmentMessage", "Reschedule request sent to staff.", "success");
            await load();
        } catch (error) { feedback("rescheduleMessage", error.message); }
    });

    el("statusFilter").addEventListener("change", render);
    await load();
});