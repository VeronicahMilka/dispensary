/* Student messages page: send a message to the dispensary and read staff replies. */
document.addEventListener("DOMContentLoaded", () => {
    const U = window.UniCare;
    const student = U.requireRole("student");
    if (!student) return;

    const el = id => document.getElementById(id);
    U.initShell(student, "Student");

    const list = el("messageList");
    const empty = el("emptyMessages");
    const feedback = el("messageFeedback");

    function show(text, type) {
        feedback.textContent = text;
        feedback.className = "message " + type;
    }

    function render(records) {
        list.replaceChildren();
        empty.hidden = records.length > 0;

        records.forEach(m => {
            const card = document.createElement("article");
            card.className = "message-card";

            const title = document.createElement("h3");
            title.textContent = m.subject;

            const body = document.createElement("p");
            body.textContent = m.body;

            const meta = document.createElement("small");
            const status = m.status || "Open";
            const badge = document.createElement("span");
            badge.className = "badge " + status.toLowerCase();
            badge.textContent = status;
            meta.append(new Date(m.createdAt).toLocaleString("en-KE") + " | ", badge);

            card.append(title, body, meta);

            (m.replies || []).forEach(reply => {
                const r = document.createElement("p");
                r.className = "staff-reply";
                r.textContent = "Staff reply (" + new Date(reply.createdAt).toLocaleString("en-KE") + "): " + reply.body;
                card.append(r);
            });

            list.append(card);
        });
    }

    async function load() {
        try {
            render(await U.apiRequest("/messages/my"));
        } catch (error) {
            show(error.message, "error");
        }
    }

    el("messageForm").addEventListener("submit", async event => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!form.reportValidity()) return;

        try {
            await U.apiRequest("/messages", {
                method: "POST",
                body: JSON.stringify({
                    subject: el("messageSubject").value.trim(),
                    body: el("messageBody").value.trim()
                })
            });
            form.reset();
            show("Message sent to the dispensary.", "success");
            await load();
        } catch (error) {
            show(error.message, "error");
        }
    });

    load();
});