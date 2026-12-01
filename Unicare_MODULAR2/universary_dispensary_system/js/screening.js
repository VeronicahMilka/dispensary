/* Student screening page: submit a health screening form and view your own history. */
document.addEventListener("DOMContentLoaded", () => {
    const U = window.UniCare;
    const student = U.requireRole("student");
    if (!student) return;

    const el = id => document.getElementById(id);
    U.initShell(student, "Student");

    const form = el("screeningForm");
    const date = el("screeningDate");
    const history = el("screeningHistory");
    const message = el("screeningMessage");

    // Local date (not UTC) so the default is correct early in the morning in Kenya.
    const today = U.today();
    date.value = today;
    date.max = today;

    function show(text, type) {
        message.textContent = text;
        message.className = "message " + type;
    }

    function render(records) {
        history.replaceChildren();

        if (!records.length) {
            const cell = history.insertRow().insertCell();
            cell.colSpan = 4;
            cell.className = "empty-state";
            cell.textContent = "No screening forms submitted.";
            return;
        }

        records.forEach(item => {
            const row = history.insertRow();
            row.insertCell().textContent = item.date;
            row.insertCell().textContent = item.wellbeing;
            row.insertCell().textContent = item.symptoms || "None";
            row.insertCell().textContent = item.updatedAt
                ? new Date(item.updatedAt).toLocaleDateString("en-KE")
                : "None";
        });
    }

    async function load() {
        try {
            render(await U.apiRequest("/screening/my"));
        } catch (error) {
            show(error.message, "error");
        }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const checked = form.querySelector('input[name="wellbeing"]:checked');
        const payload = {
            date: date.value,
            allergies: el("allergies").value.trim(),
            conditions: el("conditions").value.trim(),
            currentMedication: el("currentMedication").value.trim(),
            wellbeing: checked ? checked.value : null,
            symptoms: el("symptoms").value.trim(),
            notes: el("screeningNotes").value.trim(),
            consent: el("screeningConsent").checked
        };

        try {
            await U.apiRequest("/screening", { method: "POST", body: JSON.stringify(payload) });
            show("Screening information saved.", "success");
            await load();
        } catch (error) {
            show(error.message, "error");
        }
    });

    load();
});