const password = document.getElementById("password");
const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");

const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");

const uppercase = document.getElementById("uppercase");
const lowercase = document.getElementById("lowercase");
const numbers = document.getElementById("numbers");
const symbols = document.getElementById("symbols");

// Password length update
lengthSlider.addEventListener("input", function () {
    lengthValue.textContent = lengthSlider.value;
});

// Generate button
generateBtn.addEventListener("click", generatePassword);

function generatePassword() {

    const upperChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowerChars = "abcdefghijklmnopqrstuvwxyz";
    const numberChars = "0123456789";
    const symbolChars = "!@#$%^&*()_+-={}[]<>?/|";

    let characters = "";

    if (uppercase.checked) {
        characters += upperChars;
    }

    if (lowercase.checked) {
        characters += lowerChars;
    }

    if (numbers.checked) {
        characters += numberChars;
    }

    if (symbols.checked) {
        characters += symbolChars;
    }

    if (characters.length === 0) {
        alert("Please select at least one option.");
        return;
    }

    let newPassword = "";

    for (let i = 0; i < Number(lengthSlider.value); i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        newPassword += characters[randomIndex];
    }

    password.value = newPassword;
}

// Copy button
copyBtn.addEventListener("click", async function () {

    if (password.value === "") {
        alert("Generate a password first!");
        return;
    }

    try {
        await navigator.clipboard.writeText(password.value);

        copyBtn.innerHTML = "✅";

        setTimeout(function () {
            copyBtn.innerHTML = "📋";
        }, 1500);

    } catch (error) {
        alert("Copy failed. Please copy manually.");
    }
});