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


    const SESSION = 25 * 60;
    let remaining = SESSION;
    let timer = null;

    // Tells other scripts (Member 2's characters) what is happening.
    // state is "idle" | "studying" | "paused" | "abandoned" | "finished"
    function setState(state) {
        document.dispatchEvent(new CustomEvent("studystate", { detail: { state: state, room: key } }));
    }

    function draw() {
        const m = String(Math.floor(remaining / 60)).padStart(2, "0");
        const s = String(remaining % 60).padStart(2, "0");
        display.textContent = m + ":" + s;
        document.title = m + ":" + s + " Study Sanctuary";
    }

    function start() {
        if (timer) return;
        //if the timer is already finished, reset it to the full time again before starting a new session.
        if ( remaining <= 0) {
            remaining = SESSION;
            draw();
        }
        timer = setInterval(function () {
            remaining--;
            draw();
            if (remaining <= 0) {
                stop();
                setState("finished");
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
        remaining = SESSION;
        draw();
        setState("idle");
    });

    // Leaving the tab while studying = abandoning your studies
    document.addEventListener("visibilitychange", function () {
        if (document.hidden && timer) {
            stop();
            setState("abandoned");
        }
    });

    draw();
    setState("idle");
}