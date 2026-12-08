// account.js
// Adds an "Account" button. Clicking it opens a small panel with:
//   1. the current user's study stats (saved by progress.js)
//   2. at the bottom, the timer mode: Timer (with a duration) or Stopwatch
// It creates its own button and panel, so no HTML is needed except
// the <link> to account.css and the <script> tag for this file.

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

    // ---------- timer settings (mode + minutes) ----------
    // (Same readSettings as in script.js, keep the two identical.)
    const SETTINGS_KEY = "studySettings";
    const PRESETS = [15, 25, 45, 60];     // quick duration buttons, in minutes

    function readSettings() {
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)); } catch (e) {}
        saved = saved || {};

        let minutes = Math.round(Number(saved.minutes));
        if (!Number.isFinite(minutes) || minutes < 1) minutes = 25;
        if (minutes > 180) minutes = 180;

        return {
            mode: saved.mode === "stopwatch" ? "stopwatch" : "timer",
            minutes: minutes
        };
    }

    // save, then tell the timer on the study room page (if it is open)
    function saveSettings(settings) {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        } catch (e) {
            // storage blocked: nothing we can do
        }
        document.dispatchEvent(new CustomEvent("studysettings", { detail: settings }));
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

    // ---------- the "Timer mode" section (bottom of the panel) ----------
    let settingsBox = null;

    function buildSettings() {
        const box = el("div", "acct-settings");
        const current = readSettings();

        box.appendChild(el("h3", "acct-section", "Timer mode"));

        // Timer / Stopwatch switch
        const seg = el("div", "acct-seg");
        [["timer", "Timer"], ["stopwatch", "Stopwatch"]].forEach(function (item) {
            const isActive = current.mode === item[0];
            const btn = el("button", "acct-seg-btn" + (isActive ? " active" : ""), item[1]);
            btn.type = "button";
            btn.setAttribute("aria-pressed", isActive ? "true" : "false");
            btn.addEventListener("click", function () {
                // keep the minutes, so switching back to Timer remembers them
                saveSettings({ mode: item[0], minutes: current.minutes });
                refreshSettings();
            });
            seg.appendChild(btn);
        });
        box.appendChild(seg);

        if (current.mode === "timer") {
            box.appendChild(el("p", "acct-small", "Study time (minutes)"));

            // quick buttons: 15 / 25 / 45 / 60
            const chips = el("div", "acct-chips");
            PRESETS.forEach(function (minutes) {
                const isActive = current.minutes === minutes;
                const chip = el("button", "acct-chip" + (isActive ? " active" : ""), String(minutes));
                chip.type = "button";
                chip.setAttribute("aria-pressed", isActive ? "true" : "false");
                chip.addEventListener("click", function () {
                    saveSettings({ mode: "timer", minutes: minutes });
                    refreshSettings();
                });
                chips.appendChild(chip);
            });
            box.appendChild(chips);

            // custom number of minutes
            const customRow = el("div", "acct-custom-row");
            customRow.appendChild(el("label", "acct-small", "Custom:"));
            const input = el("input", "acct-custom");
            input.type = "number";
            input.min = "1";
            input.max = "180";
            input.value = String(current.minutes);
            input.setAttribute("aria-label", "Custom study time in minutes");
            customRow.appendChild(input);
            customRow.appendChild(el("span", "acct-small", "min"));
            box.appendChild(customRow);

            const message = el("p", "acct-msg");
            box.appendChild(message);

            input.addEventListener("change", function () {
                const minutes = Math.round(Number(input.value));
                if (input.value.trim() === "" || !Number.isFinite(minutes) || minutes < 1 || minutes > 180) {
                    message.textContent = "Enter a whole number from 1 to 180.";
                    input.value = String(current.minutes);
                    return;
                }
                saveSettings({ mode: "timer", minutes: minutes });
                refreshSettings();
            });
        } else {
            box.appendChild(el("p", "acct-small", "The stopwatch counts up until you pause it."));
        }

        box.appendChild(el("p", "acct-hint", "Changing the mode or the time resets the timer."));
        return box;
    }

    // rebuild only the settings section (the stats stay as they are)
    function refreshSettings() {
        const fresh = buildSettings();
        if (settingsBox && settingsBox.parentNode === panel) {
            panel.replaceChild(fresh, settingsBox);
        }
        settingsBox = fresh;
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

        // the timer mode section goes at the very bottom
        settingsBox = buildSettings();
        panel.appendChild(settingsBox);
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

    // click outside the panel closes it.
    // composedPath() is the list of elements the click went through. We use it
    // (not panel.contains) because clicking a setting rebuilds that section, so
    // the clicked element is already removed from the page by the time we check.
    document.addEventListener("click", function (e) {
        if (panel.hidden) return;
        const path = e.composedPath ? e.composedPath() : [];
        const inside = path.includes(panel) || path.includes(button) ||
            panel.contains(e.target) || button.contains(e.target);
        if (!inside) {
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