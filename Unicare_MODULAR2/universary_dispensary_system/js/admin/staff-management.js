/* Admin staff accounts page: create staff accounts and enable or disable them. */
document.addEventListener("DOMContentLoaded", async () => {
    const A = window.Admin;
    if (!A) return;
    const { U, el } = A;

    async function load() {
        const tbody = el("staffRows");
        try {
            const rows = await U.apiRequest("/admin/staff");

            if (!rows.length) {
                A.emptyRow(tbody, 6, "No staff accounts yet.");
                return;
            }

            tbody.replaceChildren();
            rows.forEach(s => {
                const row = tbody.insertRow();
                row.insertCell().textContent = s.fullName;
                row.insertCell().textContent = s.email;
                row.insertCell().textContent = U.text(s.jobTitle);
                row.insertCell().append(s.active ? A.badge("Active", "active") : A.badge("Disabled", "disabled"));
                row.insertCell().textContent = A.date(s.createdAt);
                row.insertCell().append(A.button(s.active ? "Disable" : "Enable", () => toggle(s)));
            });
        } catch (error) {
            A.feedback(error.message, "error");
        }
    }

    async function toggle(staff) {
        if (staff.active && !confirm("Disable " + staff.fullName + "? They will no longer be able to sign in.")) return;
        try {
            await U.apiRequest("/admin/staff/" + staff.id + "/active", {
                method: "PATCH",
                body: JSON.stringify({ active: !staff.active })
            });
            A.feedback("Account updated.");
            await load();
        } catch (error) {
            A.feedback(error.message, "error");
        }
    }

    el("staffForm").addEventListener("submit", async event => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;

        const payload = {
            fullName: el("staffName").value.trim(),
            email: el("staffEmail").value.trim().toLowerCase(),
            jobTitle: el("staffTitle").value.trim(),
            temporaryPassword: el("staffPassword").value
        };

        try {
            await U.apiRequest("/admin/staff", { method: "POST", body: JSON.stringify(payload) });
            form.reset();
            A.feedback("Staff account created.", "success", "staffFeedback");
            await load();
        } catch (error) {
            A.feedback(error.message, "error", "staffFeedback");
        }
    });

    await load();
});