/* Staff prescriptions page: issue a prescription and update the status of issued ones. */
document.addEventListener("DOMContentLoaded", async () => {
    const S = window.Staff;
    if (!S) return;
    const { U, el } = S;

    // Fills the student drop-down in the form.
    async function loadStudents() {
        const students = await U.apiRequest("/staff/students");
        const select = el("prescriptionStudent");
        select.replaceChildren(new Option("Select a student", ""));
        students.forEach(s => {
            select.append(new Option(s.name + " (" + (s.studentNumber || s.email) + ")", s.id));
        });
    }

    // Fills the table of issued prescriptions.
    async function loadList() {
        const tbody = el("prescriptionRows");
        try {
            const rows = await U.apiRequest("/staff/medications");

            if (!rows.length) {
                S.emptyRow(tbody, 6, "No prescriptions issued yet.");
                return;
            }

            tbody.replaceChildren();
            rows.forEach(p => {
                const row = tbody.insertRow();
                row.insertCell().textContent = U.text(p.studentName || p.studentId);
                row.insertCell().textContent = p.name;
                row.insertCell().textContent = p.dose + " (" + p.frequency + ")";
                row.insertCell().textContent = p.startDate + " to " + p.endDate;
                row.insertCell().append(S.badge(p.status));

                const actions = row.insertCell();
                if (p.status === "Active") {
                    actions.append(
                        S.button("Mark completed", () => setStatus(p.id, "Completed")),
                        S.button("Discontinue", () => setStatus(p.id, "Discontinued"))
                    );
                } else {
                    actions.textContent = "No action";
                }
            });
        } catch (error) {
            S.feedback(error.message, "error");
        }
    }

    async function setStatus(id, status) {
        try {
            await U.apiRequest("/staff/medications/" + id + "/status", {
                method: "PATCH",
                body: JSON.stringify({ status })
            });
            S.feedback("Status updated.");
            await loadList();
        } catch (error) {
            S.feedback(error.message, "error");
        }
    }

    el("prescriptionForm").addEventListener("submit", async event => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;

        const start = el("medicineStart").value;
        const end = el("medicineEnd").value;
        if (end < start) {
            S.feedback("End date must be on or after the start date.", "error", "prescriptionFeedback");
            return;
        }

        const payload = {
            studentId: Number(el("prescriptionStudent").value),
            name: el("medicineName").value.trim(),
            dose: el("medicineDose").value.trim(),
            frequency: el("medicineFrequency").value.trim(),
            startDate: start,
            endDate: end,
            quantity: el("medicineQuantity").value.trim(),
            notes: el("medicineNotes").value.trim()
        };

        try {
            await U.apiRequest("/staff/medications", { method: "POST", body: JSON.stringify(payload) });
            form.reset();
            S.feedback("Prescription record saved.", "success", "prescriptionFeedback");
            await loadList();
        } catch (error) {
            S.feedback(error.message, "error", "prescriptionFeedback");
        }
    });

    try {
        await loadStudents();
    } catch (error) {
        S.feedback(error.message, "error");
    }
    await loadList();
});