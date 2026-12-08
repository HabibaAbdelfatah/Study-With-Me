// progress.js
// Tracks study time using the "studystate" event that the timer sends.
// Saves the totals in localStorage, per user ("guest" if there is no account).

(function () {   // keeps our variables private, so no name clashes with script.js

    let sessionStart = null;   // the "light bulb": null = not studying right now

    // ---------- which user are we saving for? ----------
    function getKey() {
        let username = "guest";
        try {
            const user = JSON.parse(localStorage.getItem("currentUser"));
            if (user && user.username) {
                username = user.username;
            }
        } catch (e) {
            // broken or missing data: keep "guest"
        }
        return "progress:" + username;
    }

    // ---------- load / save ----------
    function emptyProgress() {
        return { totalSeconds: 0, completed: 0, days: {} };
    }

    function loadProgress() {
        try {
            const raw = localStorage.getItem(getKey());
            if (!raw) return emptyProgress();

            const data = JSON.parse(raw);
            return {
                totalSeconds: Number(data.totalSeconds) || 0,
                completed: Number(data.completed) || 0,
                days: (data.days && typeof data.days === "object") ? data.days : {}
            };
        } catch (e) {
            return emptyProgress();
        }
    }

    function saveProgress(data) {
        try {
            localStorage.setItem(getKey(), JSON.stringify(data));
        } catch (e) {
            // storage full or blocked: ignore, the timer keeps working
        }
    }

    // ---------- today's date as "YYYY-MM-DD" (local time) ----------
    function todayKey() {
        const d = new Date();
        return d.getFullYear() + "-" +
            String(d.getMonth() + 1).padStart(2, "0") + "-" +
            String(d.getDate()).padStart(2, "0");
    }

    // ---------- close the current study period and save it ----------
    function finishSegment(state) {
        if (sessionStart === null) return;      // we were not studying

        const seconds = Math.round((Date.now() - sessionStart) / 1000);
        sessionStart = null;                    // light bulb off

        const data = loadProgress();
        data.totalSeconds += seconds;

        const today = todayKey();
        data.days[today] = (data.days[today] || 0) + seconds;

        if (state === "finished") {
            data.completed++;                   // a full session was completed
        }

        saveProgress(data);
    }

    // ---------- listen to the timer ----------
    document.addEventListener("studystate", function (e) {
        const state = e.detail.state;

        if (state === "studying") {
            if (sessionStart === null) {
                sessionStart = Date.now();      // light bulb on
            }
        } else {
            // paused, abandoned, finished or idle (reset)
            finishSegment(state);
        }
    });

    // closing the tab while studying: save what we have
    window.addEventListener("pagehide", function () {
        finishSegment("pagehide");
    });

    // lets other scripts (the account panel) read the saved numbers
    window.StudyProgress = { load: loadProgress };

})();