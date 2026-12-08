
// ===== SIGNUP FORM VALIDATION =====

const signupForm = document.getElementById("signupForm");

const username = document.getElementById("username");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const formMessage = document.getElementById("formMessage");

// Password requirements
const requirements = {
    length: document.getElementById("length"),
    uppercase: document.getElementById("uppercase"),
    lowercase: document.getElementById("lowercase"),
    number: document.getElementById("number"),
    special: document.getElementById("special")
};

// Check password requirements
function checkPassword() {
    const value = password.value;

    const checks = {
        length: value.length >= 8,
        uppercase: /[A-Z]/.test(value),
        lowercase: /[a-z]/.test(value),
        number: /[0-9]/.test(value),
        special: /[^A-Za-z0-9\s]/.test(value)
    };

    for (let requirement in checks) {
        requirements[requirement].classList.toggle(
            "valid",
            checks[requirement]
        );

        requirements[requirement].classList.toggle(
            "invalid",
            value.length > 0 && !checks[requirement]
        );
    }

    return Object.values(checks).every(check => check);
}

// Update requirements while typing
password.addEventListener("input", checkPassword);

// Email validation
function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Form submission
signupForm.addEventListener("submit", function (event) {

    event.preventDefault();

    // Reset message
    formMessage.textContent = "";
    formMessage.style.color = "#d95375";

    // Check empty fields
    if (
        username.value.trim() === "" ||
        email.value.trim() === "" ||
        password.value === "" ||
        confirmPassword.value === ""
    ) {
        formMessage.textContent = "Please fill in all fields.";
        return;
    }

    // Check email
    if (!isValidEmail(email.value.trim())) {
        formMessage.textContent = "Please enter a valid email address.";
        return;
    }

    // Check password requirements
    if (!checkPassword()) {
        formMessage.textContent = "Your password does not meet all requirements.";
        return;
    }

    // Check password confirmation
    if (password.value !== confirmPassword.value) {
        formMessage.textContent = "Passwords do not match.";
        return;
    }

//all validation passed, save the current user but not the password (unsafe) + redirect user to the rooms page when session finished.
try {
        localStorage.setItem("currentUser", JSON.stringify({
            username: username.value.trim(),
            email: email.value.trim()
        }));
    } catch (e) {
        console.warn("Could not save the current user:", e);
    }
    // All validations passed
   formMessage.style.color = "#579b78";
formMessage.textContent = "Account created successfully! Welcome to Study Sanctuary!";

setTimeout(function () {
    window.location.href = "rooms.html";
}, 2000);
});
