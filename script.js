// Which room was chosen? URL first (?room=milo), then saved choice, else lili.
function getRoomKey() {
    let key = new URLSearchParams(window.location.search).get("room");
    if (!key) {
        try { key = localStorage.getItem("selectedRoom"); } catch (e) { key = null; }
    }
    return ["milo", "lili", "iggy"].includes(key) ? key : "lili";
}

// ---------- FLOATING BACKGROUND SPECKS ----------
const bg = document.querySelector(".bg");
if (bg) {
    for (let i = 0; i < 16; i++) {
        const s = document.createElement("span");
        const size = 8 + Math.random() * 16;
        s.className = "speck";
        s.style.width = s.style.height = size + "px";
        s.style.left = Math.random() * 100 + "%";
        s.style.animationDuration = 12 + Math.random() * 14 + "s";
        s.style.animationDelay = -Math.random() * 20 + "s";
        bg.appendChild(s);
    }
}

// ---------- HOME PAGE ----------
const startButton = document.getElementById("startButton");
if (startButton) {
    startButton.addEventListener("click", function () {
        window.location.href = "rooms.html";
    });
}

// ---------- ROOM SELECTION PAGE ----------
const roomCards = document.querySelectorAll(".room-card");
const continueButton = document.getElementById("continueButton");
const selectionMessage = document.getElementById("selectionMessage");
let selectedRoom = null;

if (roomCards.length > 0 && continueButton && selectionMessage) {
    roomCards.forEach(function (card) {
        card.querySelector(".select-button").addEventListener("click", function () {
            roomCards.forEach(function (room) { room.classList.remove("selected"); });
            card.classList.add("selected");

            selectedRoom = card.dataset.room || (card.className.match(/(milo|lili|iggy)-room/) || [])[1]; // "milo", "lili" or "iggy"
            selectionMessage.textContent = card.querySelector("h2").textContent + " selected!";
            continueButton.disabled = false;
        });
    });

    continueButton.addEventListener("click", function () {
        if (selectedRoom !== null) {
            try { localStorage.setItem("selectedRoom", selectedRoom); } catch (e) {}
            window.location.href = "study-room.html?room=" + selectedRoom;
        }
    });
}

function goHome() {
    window.location.href = "index.html";
}

function goRooms() {
    window.location.href = "rooms.html";
}

// ---------- STUDY ROOM PAGE ----------
const timerDisplay = document.getElementById("timerDisplay");

if (timerDisplay) {
    const rooms = {
        milo: { title: "Milo's Cozy Den", theme: "theme-milo" },
        lili: { title: "Lili's Blossom Room", theme: "theme-lili" },
        iggy: { title: "Iggy's Magic Studio", theme: "theme-iggy" }
    };
    const key = getRoomKey();
    document.body.classList.add(rooms[key].theme);
    document.getElementById("roomTitle").textContent = rooms[key].title;

    const display = document.getElementById("timerDisplay");
    const startBtn = document.getElementById("startBtn");
    const pauseBtn = document.getElementById("pauseBtn");
    const resetBtn = document.getElementById("resetBtn");
    const ringFill = document.getElementById("ringFill");
    const modeLabel = document.getElementById("modeLabel");


// Expand and collapse the study room
const stage = document.getElementById("stage");

function toggleRoom() {
    document.body.classList.toggle("room-expanded");
}

stage.addEventListener("click", toggleRoom);

stage.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleRoom();
    }
});

// Escape key closes expanded room
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        document.body.classList.remove("room-expanded");
    }
});


    // ----- timer settings: chosen in the Account panel, saved in localStorage -----
    // mode is "timer" (counts down) or "stopwatch" (counts up), minutes is 1 to 180.
    // (Same function as in account.js, keep the two identical.)
    function readSettings() {
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem("studySettings")); } catch (e) {}
        saved = saved || {};

        let minutes = Math.round(Number(saved.minutes));
        if (!Number.isFinite(minutes) || minutes < 1) minutes = 25;
        if (minutes > 180) minutes = 180;

        return {
            mode: saved.mode === "stopwatch" ? "stopwatch" : "timer",
            minutes: minutes
        };
    }

    const RING = 289.03;       // length of the progress ring (same number as in room-effects.css)

    let mode = "timer";
    let total = 25 * 60;       // length of one countdown session, in seconds
    let remaining = total;     // used in timer mode (counts down)
    let elapsed = 0;           // used in stopwatch mode (counts up)
    let timer = null;

    // Tells other scripts (Member 2's characters) what is happening.
    // state is "idle" | "studying" | "paused" | "abandoned" | "finished"
    function setState(state) {
        document.dispatchEvent(new CustomEvent("studystate", { detail: { state: state, room: key } }));
    }

    // 65 -> "01:05", 3725 -> "1:02:05"
    function format(seconds) {
        const h = Math.floor(seconds / 3600);
        const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
        const s = String(seconds % 60).padStart(2, "0");
        return h > 0 ? h + ":" + m + ":" + s : m + ":" + s;
    }

    function draw() {
        const text = format(mode === "timer" ? remaining : elapsed);
        display.textContent = text;
        display.classList.toggle("long", text.length > 5);   // smaller font for h:mm:ss
        document.title = text + " Study Sanctuary";

        // progress ring: timer = how much of the session is done,
        // stopwatch = fills once every minute
        const done = mode === "timer" ? 1 - remaining / total : (elapsed % 60) / 60;
        if (ringFill) {
            ringFill.style.strokeDashoffset = RING * (1 - done);
        }
    }

    // apply the chosen mode and duration, and show it
    function applySettings(settings) {
        mode = settings.mode;
        total = settings.minutes * 60;
        remaining = total;
        elapsed = 0;

        if (modeLabel) {
            modeLabel.textContent = mode === "timer"
                ? "Timer · " + settings.minutes + " min"
                : "Stopwatch";
        }
        draw();
    }

    function start() {
        if (timer) return;
        // if the timer is already finished, reset it to the full time before starting a new session.
        if (mode === "timer" && remaining <= 0) {
            remaining = total;
            draw();
        }
        timer = setInterval(function () {
            if (mode === "timer") {
                remaining--;
                draw();
                if (remaining <= 0) {
                    stop();
                    setState("finished");
                }
            } else {
                elapsed++;      // stopwatch never finishes by itself
                draw();
            }
        }, 1000);
        setState("studying");
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    startBtn.addEventListener("click", start);

    pauseBtn.addEventListener("click", function () {
        if (!timer) return;
        stop();
        setState("paused");
    });

    resetBtn.addEventListener("click", function () {
        stop();
        remaining = total;
        elapsed = 0;
        draw();
        setState("idle");
    });

    // The Account panel changed the mode or the duration: stop and start fresh.
    // ("idle" also tells progress.js to save any time already studied.)
    document.addEventListener("studysettings", function () {
        stop();
        applySettings(readSettings());
        setState("idle");
    });

    // Leaving the tab while studying = abandoning your studies
    document.addEventListener("visibilitychange", function () {
        if (document.hidden && timer) {
            stop();
            setState("abandoned");
        }
    });

    applySettings(readSettings());
    setState("idle");
}