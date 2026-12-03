// Room pictures + animations for the study room page (Member 1)
const roomImg = document.getElementById("roomImg");

if (roomImg) {
    const key = getRoomKey();

    // glow = [x%, y%, size%, color, seconds]  (positions match the room pictures)
    const rooms = {
        milo: {
            img: "milo-room.png", alt: "Milo's Cozy Den", weather: "rain",
            glows: [[50, 35, 16, "rgba(255,190,110,0.9)", 3], [41, 37, 9, "rgba(255,200,120,0.8)", 2.4], [33, 27, 18, "rgba(180,215,255,0.55)", 5]]
        },
        lili: {
            img: "lili-room.png", alt: "Lili's Blossom Room", weather: "petals",
            glows: [[40, 41, 11, "rgba(190,200,255,0.8)", 2.8], [33, 29, 18, "rgba(255,235,245,0.7)", 5], [49, 30, 7, "rgba(255,230,160,0.7)", 3.5]]
        },
        iggy: {
            img: "iggy-room.png", alt: "Iggy's Magic Studio", weather: "stars",
            glows: [[36, 44, 14, "rgba(190,140,255,0.95)", 3], [29, 23, 9, "rgba(255,220,100,0.85)", 2.2], [44, 24, 9, "rgba(255,220,100,0.85)", 2.8],
                    [48, 12, 9, "rgba(255,220,100,0.85)", 2.5], [56, 18, 9, "rgba(255,220,100,0.85)", 3.1], [74, 38, 20, "rgba(120,140,255,0.4)", 6], [88, 73, 10, "rgba(200,150,255,0.8)", 3.6]]
        }
    };
    const room = rooms[key];
    roomImg.src = room.img;
    roomImg.alt = room.alt;

    // helper: add n random elements to a box
    function spawn(box, cls, n, setup) {
        for (let i = 0; i < n; i++) {
            const el = document.createElement("span");
            el.className = cls;
            el.style.left = Math.random() * 100 + "%";
            el.style.top = Math.random() * 100 + "%";
            el.style.animationDelay = -Math.random() * 9 + "s";
            if (setup) setup(el, i);
            box.appendChild(el);
        }
    }
    function layer(cls) {
        const el = document.createElement("div");
        el.className = cls;
        weather.appendChild(el);
    }

    // glowing lights inside the picture
    const glows = document.getElementById("glows");
    room.glows.forEach(function (g) {
        const el = document.createElement("span");
        el.className = "glow";
        el.style.cssText = "--x:" + g[0] + "%;--y:" + g[1] + "%;--s:" + g[2] + "%;--c:" + g[3] + ";--d:" + g[4] + "s;animation-delay:" + -Math.random() * g[4] + "s";
        glows.appendChild(el);
    });

    // ===== page background weather =====
    const weather = document.getElementById("weather");
    const sky = document.createElement("div");   // wrapper so spawn() can fill it
    sky.style.cssText = "position:absolute;inset:0";
    weather.appendChild(sky);

    if (key === "milo") {
        spawn(sky, "drop", 70, function (el) { el.style.top = "0"; el.style.animationDuration = 0.7 + Math.random() * 0.6 + "s"; });
        layer("mist"); layer("mist two"); layer("flash");
    }
    if (key === "lili") {
        spawn(sky, "petal", 22, function (el) {
            el.style.top = "0";
            el.style.setProperty("--s", 10 + Math.random() * 14 + "px");
            el.style.animationDuration = 8 + Math.random() * 8 + "s";
        });
        layer("rays");
    }
    if (key === "iggy") {
        spawn(sky, "star", 45, function (el) {
            el.style.setProperty("--s", 3 + Math.random() * 5 + "px");
            el.style.animationDuration = 2 + Math.random() * 4 + "s";
        });
        layer("shooting"); layer("aurora");
    }

    // ===== expanded-room animations (behind the picture) =====
    const box = document.getElementById("roomParticles");

    spawn(box, "mote", 22);   // soft floating lights in every room

    if (key === "milo") {     // paw prints walk across the background
        const W = window.innerWidth, H = window.innerHeight, n = 12;
        const angle = Math.atan2(W * 0.88, H * 0.7) * 180 / Math.PI;
        for (let i = 0; i < n; i++) {
            const paw = document.createElement("span");
            const t = i / (n - 1);
            paw.className = "paw";
            paw.style.left = W * (0.06 + 0.88 * t) + "px";
            paw.style.top = H * (0.86 - 0.7 * t) + (i % 2 ? 18 : -18) + "px";
            paw.style.rotate = angle + (i % 2 ? 10 : -10) + "deg";
            paw.style.animationDelay = i * 0.7 + "s";
            box.appendChild(paw);
        }
    }

    if (key === "lili") {     // pink butterflies
        spawn(box, "butterfly", 7, function (el) {
            for (let k = 1; k <= 3; k++) {
                el.style.setProperty("--x" + k, Math.random() * 40 - 20 + "vw");
                el.style.setProperty("--y" + k, Math.random() * 40 - 20 + "vh");
            }
            el.style.setProperty("--t", 16 + Math.random() * 10 + "s");
            el.style.scale = 0.8 + Math.random() * 0.8;
        });
    }

    if (key === "iggy") {     // twinkling stars + sparkles
        spawn(box, "glyph", 30, function (el, i) {
            el.textContent = i % 3 ? "✦" : "✧";
            el.style.fontSize = 14 + Math.random() * 14 + "px";
            el.style.animationDuration = 2 + Math.random() * 3 + "s";
        });
    }

    // ===== room tilts gently with the mouse =====
    const stage = document.getElementById("stage");
    if (window.matchMedia("(hover: hover)").matches) {
        document.addEventListener("mousemove", function (e) {
            stage.style.setProperty("--ry", (e.clientX / window.innerWidth - 0.5) * 10 + "deg");
            stage.style.setProperty("--rx", -(e.clientY / window.innerHeight - 0.5) * 8 + "deg");
        });
    }

    // ===== progress ring follows the timer text =====
    const display = document.getElementById("timerDisplay");
    const ring = document.getElementById("ringFill");
    const C = 289.03, TOTAL = 25 * 60;
    function updateRing() {
        const p = display.textContent.split(":");
        ring.style.strokeDashoffset = C * ((parseInt(p[0], 10) * 60 + parseInt(p[1], 10)) / TOTAL);
    }
    new MutationObserver(updateRing).observe(display, { childList: true, characterData: true, subtree: true });
    updateRing();

    // ===== react to the timer: studying / paused / abandoned / finished =====
    document.body.dataset.state = "idle";
    document.addEventListener("studystate", function (e) {
        document.body.dataset.state = e.detail.state;
        if (e.detail.state !== "finished") return;
        const colors = ["#ffb0c9", "#ffe98a", "#a9bdd4", "#c4a8ff", "#9ef0d0"];
        for (let i = 0; i < 60; i++) {
            const c = document.createElement("span");
            c.className = "confetti";
            c.style.left = Math.random() * 100 + "%";
            c.style.background = colors[i % colors.length];
            c.style.setProperty("--dx", (Math.random() - 0.5) * 200 + "px");
            c.style.animationDelay = Math.random() * 0.8 + "s";
            document.body.appendChild(c);
            setTimeout(function () { c.remove(); }, 5000);
        }
    });
}