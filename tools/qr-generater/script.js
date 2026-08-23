// =====================================
// NovaTools - QR Code Generator
// =====================================

const qrText = document.getElementById("qrText");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");

const qrBox = document.getElementById("qrBox");
const loader = document.getElementById("loader");
const successMsg = document.getElementById("successMsg");


// Generate QR Code
generateBtn.addEventListener("click", function () {

    const text = qrText.value.trim();

    // Empty input check
    if (text === "") {

        successMsg.textContent = "⚠️ Please enter some text or a URL.";
        successMsg.style.color = "#f87171";

        qrBox.innerHTML = "";

        return;
    }


    // Clear previous QR
    qrBox.innerHTML = "";

    successMsg.textContent = "";

    // Show loader
    loader.style.display = "block";

    generateBtn.disabled = true;


    // Small loading effect
    setTimeout(function () {

        // Generate QR
        new QRCode(qrBox, {
            text: text,
            width: 220,
            height: 220,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });


        // Hide loader
        loader.style.display = "none";

        generateBtn.disabled = false;


        // Success message
        successMsg.textContent = "✓ QR Code generated successfully!";
        successMsg.style.color = "#22c55e";

    }, 500);

});


// Download QR Code
downloadBtn.addEventListener("click", function () {

    const qrImage = qrBox.querySelector("img");

    if (!qrImage) {

        successMsg.textContent =
            "⚠️ Generate a QR Code first.";

        successMsg.style.color = "#f87171";

        return;
    }


    const link = document.createElement("a");

    link.href = qrImage.src;

    link.download = "NovaTools-QR-Code.png";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);


    successMsg.textContent =
        "✓ QR Code downloaded successfully!";

    successMsg.style.color = "#22c55e";

});