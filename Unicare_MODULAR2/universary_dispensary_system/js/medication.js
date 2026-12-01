/* Student medication page: shows prescriptions issued to the signed-in student (read-only). */
document.addEventListener("DOMContentLoaded", async () => {
    const U = window.UniCare;
    const student = U.requireRole("student");
    if (!student) return;

    const el = id => document.getElementById(id);
    U.initShell(student, "Student");

    const list = el("medicationList");
    const empty = el("emptyMedication");
    const filter = el("medicationFilter");
    let records = [];

    function render() {
        list.replaceChildren();

        const shown = records
            .filter(item => filter.value === "All" || item.status === filter.value)
            .sort((a, b) => String(b.startDate).localeCompare(String(a.startDate)));

        empty.hidden = shown.length > 0;

        // Summary cards
        el("activeCount").textContent = records.filter(item => item.status === "Active").length;
        el("totalCount").textContent = records.length;
        const dates = records.map(item => item.startDate).filter(Boolean).sort();
        el("lastUpdated").textContent = dates.length
            ? new Date(dates[dates.length - 1] + "T00:00:00").toLocaleDateString("en-KE")
            : "None";

        // One card per prescription
        shown.forEach(item => {
            const card = document.createElement("article");
            card.className = "medication-card";

            const title = document.createElement("h3");
            title.textContent = item.name || "Medication";

            const status = item.status || "Active";
            const badge = document.createElement("span");
            badge.className = "badge " + status.toLowerCase();
            badge.textContent = status;

            const details = document.createElement("dl");
            [
                ["Dose / instructions", item.dose],
                ["Frequency", item.frequency],
                ["Quantity", item.quantity],
                ["Prescribed by", item.prescribedBy],
                ["Start date", item.startDate],
                ["End date", item.endDate],
                ["Notes", item.notes]
            ].forEach(([label, value]) => {
                if (!value) return;
                const dt = document.createElement("dt");
                const dd = document.createElement("dd");
                dt.textContent = label;
                dd.textContent = value;
                details.append(dt, dd);
            });

            card.append(title, badge, details);
            list.append(card);
        });
    }

    try {
        records = await U.apiRequest("/medications/my");
        render();
    } catch (error) {
        empty.hidden = false;
        empty.textContent = error.message;
    }

    filter.addEventListener("change", render);
});