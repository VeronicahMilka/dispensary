/* Staff appointments page: review, confirm, decline, complete and handle reschedule requests. */
document.addEventListener("DOMContentLoaded", async () => {
    const S = window.Staff;
    if (!S) return;
    const { U, el } = S;
    let appointments = [];

    function render() {
        const tbody = el("staffAppointmentRows");
        const filter = el("appointmentFilter").value;

        const rows = appointments.filter(a =>
            filter === "All" ||
            (filter === "Open" && S.isOpen(a)) ||
            a.status === filter
        );

        if (!rows.length) {
            S.emptyRow(tbody, 6, "No appointments in this view.");
            return;
        }

        tbody.replaceChildren();
        rows.forEach(a => {
            const row = tbody.insertRow();

            // Student
            row.insertCell().append(a.studentName || "Student", document.createElement("br"), a.studentNumber || "");

            // Service and reason
            row.insertCell().append(
                a.service + " (" + a.visitType + ")",
                document.createElement("br"),
                a.reason || "No reason given"
            );

            // Date and time (plus requested new time, if any)
            const schedule = row.insertCell();
            schedule.textContent = S.when(a);
            if (a.rescheduleRequest) {
                schedule.append(
                    document.createElement("br"),
                    "Requested: " + a.rescheduleRequest.requestedDate + " " + U.fmtTime(a.rescheduleRequest.requestedTime)
                );
            }

            // Status
            row.insertCell().append(S.badge(a.status));

            // Private staff note
            const noteCell = row.insertCell();
            const input = document.createElement("input");
            input.maxLength = 300;
            input.placeholder = "Private staff note";
            input.value = a.staffNotes || "";
            noteCell.append(input, S.button("Save note", () => update(a.id, a.status, input.value.trim())));

            // Actions depend on the current status
            const actions = row.insertCell();
            if (a.status === "Pending") {
                actions.append(
                    S.button("Confirm", () => update(a.id, "Confirmed")),
                    S.button("Decline", () => update(a.id, "Cancelled"))
                );
            }
            if (a.status === "Confirmed") {
                actions.append(
                    S.button("Complete", () => update(a.id, "Completed")),
                    S.button("Cancel", () => update(a.id, "Cancelled"))
                );
            }
            if (a.status === "Reschedule Requested") {
                actions.append(
                    S.button("Approve new time", () => decide(a.id, "approve")),
                    S.button("Decline request", () => decide(a.id, "decline"))
                );
            }
            if (!actions.childElementCount) actions.textContent = "No action";
        });
    }

    async function update(id, status, staffNotes) {
        try {
            await U.apiRequest("/staff/appointments/" + id, {
                method: "PATCH",
                body: JSON.stringify({ status, staffNotes })
            });
            S.feedback("Appointment updated.");
            await load();
        } catch (error) {
            S.feedback(error.message, "error");
        }
    }

    async function decide(id, decision) {
        try {
            await U.apiRequest("/staff/appointments/" + id + "/reschedule/" + decision, { method: "POST" });
            S.feedback("Reschedule request " + (decision === "approve" ? "approved." : "declined."));
            await load();
        } catch (error) {
            S.feedback(error.message, "error");
        }
    }

    async function load() {
        try {
            appointments = await U.apiRequest("/staff/appointments");
            render();
            S.refreshDots();
        } catch (error) {
            S.feedback(error.message, "error");
        }
    }

    el("appointmentFilter").addEventListener("change", render);
    await load();
});