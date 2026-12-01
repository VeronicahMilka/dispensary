/* Staff messages page: read student messages, reply and close conversations. */
document.addEventListener("DOMContentLoaded", async () => {
    const S = window.Staff;
    if (!S) return;
    const { U, el } = S;

    function render(messages) {
        const list = el("staffMessageList");
        list.replaceChildren();
        el("emptyStaffMessages").hidden = messages.length > 0;

        messages.forEach(m => {
            const card = document.createElement("article");
            card.className = "message-card";

            const title = document.createElement("h3");
            title.textContent = m.subject + " - " + (m.studentName || "Student") + " (" + (m.studentNumber || "") + ")";

            const body = document.createElement("p");
            body.textContent = m.body;

            const meta = document.createElement("small");
            meta.append(new Date(m.createdAt).toLocaleString("en-KE") + " | ", S.badge(m.status));

            card.append(title, body, meta);

            (m.replies || []).forEach(reply => {
                const r = document.createElement("p");
                r.className = "staff-reply";
                r.textContent = (reply.by || "Staff") + ": " + reply.body;
                card.append(r);
            });

            // Reply form and close button only while the conversation is not closed
            if (m.status !== "Closed") {
                const form = document.createElement("form");
                const input = document.createElement("textarea");
                const send = document.createElement("button");

                input.required = true;
                input.maxLength = 2000;
                input.placeholder = "Write a reply";
                send.type = "submit";
                send.className = "secondary-btn";
                send.textContent = "Reply";
                form.append(input, send);

                form.addEventListener("submit", async event => {
                    event.preventDefault();
                    try {
                        await U.apiRequest("/staff/messages/" + m.id + "/reply", {
                            method: "POST",
                            body: JSON.stringify({ body: input.value.trim() })
                        });
                        S.feedback("Reply sent.");
                        await load();
                    } catch (error) {
                        S.feedback(error.message, "error");
                    }
                });

                const closeButton = S.button("Close conversation", async () => {
                    try {
                        await U.apiRequest("/staff/messages/" + m.id + "/close", { method: "PATCH" });
                        await load();
                    } catch (error) {
                        S.feedback(error.message, "error");
                    }
                });

                card.append(form, closeButton);
            }

            list.append(card);
        });
    }

    async function load() {
        try {
            render(await U.apiRequest("/staff/messages"));
            S.refreshDots();
        } catch (error) {
            S.feedback(error.message, "error");
        }
    }

    await load();
});