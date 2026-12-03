
const characterImage = document.querySelector(".room-character");

// Get the selected room
function getSelectedRoom() {
    const params = new URLSearchParams(window.location.search);
    let room = params.get("room");

    if (!room) {
        room = localStorage.getItem("selectedRoom");
    }

    return ["milo", "lili", "iggy"].includes(room) ? room : "lili";
}

const characterRoom = getSelectedRoom();

// Get the images for the selected character
const happyImage = characterImage.getAttribute(`data-${characterRoom}-happy`);
const sadImage = characterImage.getAttribute(`data-${characterRoom}-sad`);

// Change character state
function updateCharacter(state) {
    if (!characterImage) return;

    characterImage.classList.remove("is-running", "is-paused");

    if (state === "studying") {
        characterImage.src = happyImage;
        characterImage.classList.add("is-running");
    }
    else if (state === "paused") {
        characterImage.src = sadImage;
        characterImage.classList.add("is-paused");
    }
    else {
        characterImage.src = sadImage;
    }
}

// Listen to timer events
document.addEventListener("studystate", function(event) {
    updateCharacter(event.detail.state);
});

// Initial character state
updateCharacter("idle");
