(function () {

    // ---------- small helper: create an element safely ----------
    // textContent (not innerHTML) so a username can never inject HTML.
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // ---------- read the saved data ----------
    function readUser() {
        try {
            const user = JSON.parse(localStorage.getItem("currentUser"));
            return (user && user.username) ? user : null;
        } catch (e) {
            return null;
        }
    }

    function readProgress(user) {
        const key = "progress:" + (user ? user.username : "guest");
        try {
            const data = JSON.parse(localStorage.getItem(key));
            if (data) {
                return {
                    totalSeconds: Number(data.totalSeconds) || 0,
                    completed: Number(data.completed) || 0,
                    days: (data.days && typeof data.days === "object") ? data.days : {}
                };
            }
        } catch (e) {
            // broken data: fall through to the empty version
        }
        return { totalSeconds: 0, completed: 0, days: {} };
    }

    // ---------- formatting ----------
    function formatTime(totalSeconds) {
        const sec = Math.max(0, Math.round(totalSeconds));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        if (h > 0) return h + "h " + String(m).padStart(2, "0") + "m";
        if (m > 0) return m + "m " + String(s).padStart(2, "0") + "s";
        return s + "s";
    }

    function dateKey(date) {   // "YYYY-MM-DD" in local time (same format as progress.js)
        return date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0") + "-" +
            String(date.getDate()).padStart(2, "0");
    }

    // ---------- build the button and the panel ----------
    const button = el("button", "acct-button", "Account");
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", "false");

    const panel = el("div", "acct-panel");
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Your account");

    function statRow(label, value) {
        const row = el("div", "acct-row");
        row.appendChild(el("span", "acct-label", label));
        row.appendChild(el("span", "acct-value", value));
        return row;
    }

    // fill the panel with fresh numbers (called every time it opens)
    function render() {
        panel.textContent = "";   // clear the old content

        const user = readUser();
        const progress = readProgress(user);

        const top = el("div", "acct-top");
        top.appendChild(el("h2", "acct-title", user ? user.username : "Guest"));
        const closeBtn = el("button", "acct-close", "×");
        closeBtn.type = "button";
        closeBtn.setAttribute("aria-label", "Close");
        closeBtn.addEventListener("click", closePanel);
        top.appendChild(closeBtn);
        panel.appendChild(top);

        if (user) {
            panel.appendChild(el("p", "acct-email", user.email || ""));
        } else {
            const note = el("p", "acct-note", "You are not signed up yet. ");
            const link = el("a", "acct-link", "Create an account");
            link.href = "signup.html";
            note.appendChild(link);
            panel.appendChild(note);
        }

        const today = progress.days[dateKey(new Date())] || 0;

        panel.appendChild(el("h3", "acct-section", "Your study"));
        panel.appendChild(statRow("Total study time", formatTime(progress.totalSeconds)));
        panel.appendChild(statRow("Today", formatTime(today)));
        panel.appendChild(statRow("Sessions completed", String(progress.completed)));

        panel.appendChild(el("h3", "acct-section", "Last 7 days"));
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const label = i === 0 ? "Today" : i === 1 ? "Yesterday" : dateKey(d);
            panel.appendChild(statRow(label, formatTime(progress.days[dateKey(d)] || 0)));
        }

        panel.appendChild(el("p", "acct-hint", "Time is saved when you pause, finish or reset the timer."));
    }

    // ---------- open / close ----------
    function openPanel() {
        render();
        panel.hidden = false;
        button.setAttribute("aria-expanded", "true");
    }

    function closePanel() {
        panel.hidden = true;
        button.setAttribute("aria-expanded", "false");
    }

    button.addEventListener("click", function () {
        if (panel.hidden) openPanel(); else closePanel();
    });

    // click outside the panel closes it
    document.addEventListener("click", function (e) {
        if (!panel.hidden && !panel.contains(e.target) && !button.contains(e.target)) {
            closePanel();
        }
    });

    // Escape closes it
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closePanel();
    });

    // ---------- add them to the page ----------
    function mount() {
        document.body.appendChild(button);
        document.body.appendChild(panel);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mount);
    } else {
        mount();
    }

})();
