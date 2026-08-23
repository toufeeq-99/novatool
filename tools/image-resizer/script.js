/* =========================================
   NovaTools - Image Resizer
========================================= */


/* =========================================
   ELEMENTS
========================================= */

const imageFile =
    document.getElementById("imageFile");

const previewSection =
    document.getElementById("previewSection");

const previewImage =
    document.getElementById("previewImage");

const originalDimensions =
    document.getElementById("originalDimensions");

const settingsSection =
    document.getElementById("settingsSection");

const widthInput =
    document.getElementById("width");

const heightInput =
    document.getElementById("height");

const aspectRatio =
    document.getElementById("aspectRatio");

const presetButtons =
    document.querySelectorAll(".preset-btn");

const resultSection =
    document.getElementById("resultSection");

const resultOriginal =
    document.getElementById("resultOriginal");

const resultNew =
    document.getElementById("resultNew");

const resultFileSize =
    document.getElementById("resultFileSize");

const resizeBtn =
    document.getElementById("resizeBtn");

const downloadBtn =
    document.getElementById("downloadBtn");

const clearBtn =
    document.getElementById("clearBtn");

const status =
    document.getElementById("status");


/* =========================================
   VARIABLES
========================================= */

let selectedImage = null;

let resizedBlob = null;

let resizedURL = null;

let originalWidth = 0;

let originalHeight = 0;

let aspectRatioValue = 1;


/* =========================================
   IMAGE SELECT
========================================= */

imageFile.addEventListener(
    "change",
    function () {

        const file =
            imageFile.files[0];


        if (!file) {
            return;
        }


        /* Check image */

        if (!file.type.startsWith("image/")) {

            status.textContent =
                "❌ Please select a valid image.";

            return;
        }


        selectedImage = file;


        /* Read image */

        const reader =
            new FileReader();


        reader.onload =
            function (event) {

                const img =
                    new Image();


                img.onload =
                    function () {

                        originalWidth =
                            img.width;

                        originalHeight =
                            img.height;


                        aspectRatioValue =
                            originalWidth /
                            originalHeight;


                        /* Set dimensions */

                        widthInput.value =
                            originalWidth;

                        heightInput.value =
                            originalHeight;


                        /* Show dimensions */

                        originalDimensions.textContent =
                            originalWidth +
                            " × " +
                            originalHeight +
                            " px";


                        /* Preview */

                        previewImage.src =
                            event.target.result;


                        /* Show sections */

                        previewSection.style.display =
                            "block";

                        settingsSection.style.display =
                            "block";

                        resultSection.style.display =
                            "none";


                        /* Buttons */

                        resizeBtn.disabled =
                            false;

                        downloadBtn.disabled =
                            true;


                        /* Reset old result */

                        resizedBlob =
                            null;


                        if (resizedURL) {

                            URL.revokeObjectURL(
                                resizedURL
                            );

                            resizedURL =
                                null;
                        }


                        status.textContent =
                            "✅ Image selected. Set your desired size.";

                    };


                img.onerror =
                    function () {

                        status.textContent =
                            "❌ Could not read this image.";

                    };


                img.src =
                    event.target.result;

            };


        reader.readAsDataURL(file);

    }
);


/* =========================================
   WIDTH CHANGE
========================================= */

widthInput.addEventListener(
    "input",
    function () {

        if (
            aspectRatio.checked &&
            originalWidth > 0
        ) {

            const newWidth =
                Number(widthInput.value);


            if (newWidth > 0) {

                const newHeight =
                    Math.round(
                        newWidth /
                        aspectRatioValue
                    );


                heightInput.value =
                    newHeight;

            }

        }

    }
);


/* =========================================
   HEIGHT CHANGE
========================================= */

heightInput.addEventListener(
    "input",
    function () {

        if (
            aspectRatio.checked &&
            originalHeight > 0
        ) {

            const newHeight =
                Number(heightInput.value);


            if (newHeight > 0) {

                const newWidth =
                    Math.round(
                        newHeight *
                        aspectRatioValue
                    );


                widthInput.value =
                    newWidth;

            }

        }

    }
);


/* =========================================
   PRESET BUTTONS
========================================= */

presetButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            function () {

                if (!selectedImage) {

                    status.textContent =
                        "⚠️ Please select an image first.";

                    return;
                }


                const percent =
                    Number(
                        button.dataset.percent
                    );


                const newWidth =
                    Math.round(
                        originalWidth *
                        percent /
                        100
                    );


                const newHeight =
                    Math.round(
                        originalHeight *
                        percent /
                        100
                    );


                widthInput.value =
                    newWidth;

                heightInput.value =
                    newHeight;


                status.textContent =
                    percent === 100
                        ? "📐 Original dimensions restored."
                        : "📐 Size set to " +
                          percent +
                          "%.";

            }
        );

    }
);


/* =========================================
   RESIZE IMAGE
========================================= */

resizeBtn.addEventListener(
    "click",
    function () {

        if (!selectedImage) {

            status.textContent =
                "⚠️ Please select an image first.";

            return;
        }


        const newWidth =
            Number(
                widthInput.value
            );

        const newHeight =
            Number(
                heightInput.value
            );


        /* Validate */

        if (
            !newWidth ||
            !newHeight ||
            newWidth < 1 ||
            newHeight < 1
        ) {

            status.textContent =
                "⚠️ Please enter valid dimensions.";

            return;
        }


        resizeBtn.disabled =
            true;

        downloadBtn.disabled =
            true;


        status.textContent =
            "⏳ Resizing image...";


        const reader =
            new FileReader();


        reader.onload =
            function (event) {

                const img =
                    new Image();


                img.onload =
                    function () {

                        /* Canvas */

                        const canvas =
                            document.createElement(
                                "canvas"
                            );


                        const ctx =
                            canvas.getContext(
                                "2d"
                            );


                        canvas.width =
                            newWidth;

                        canvas.height =
                            newHeight;


                        /* Better image quality */

                        ctx.imageSmoothingEnabled =
                            true;

                        ctx.imageSmoothingQuality =
                            "high";


                        /* Draw resized image */

                        ctx.drawImage(
                            img,
                            0,
                            0,
                            newWidth,
                            newHeight
                        );


                        /*
                           Keep PNG as PNG.
                           Keep JPG/JPEG as JPEG.
                        */

                        let outputType =
                            "image/jpeg";


                        if (
                            selectedImage.type ===
                            "image/png"
                        ) {

                            outputType =
                                "image/png";

                        }


                        const outputQuality =
                            outputType ===
                            "image/jpeg"
                                ? 0.92
                                : undefined;


                        canvas.toBlob(
                            function (blob) {

                                if (!blob) {

                                    status.textContent =
                                        "❌ Resize failed.";

                                    resizeBtn.disabled =
                                        false;

                                    return;
                                }


                                resizedBlob =
                                    blob;


                                /* Revoke old URL */

                                if (resizedURL) {

                                    URL.revokeObjectURL(
                                        resizedURL
                                    );

                                }


                                resizedURL =
                                    URL.createObjectURL(
                                        blob
                                    );


                                /* Result */

                                resultOriginal.textContent =
                                    originalWidth +
                                    " × " +
                                    originalHeight +
                                    " px";


                                resultNew.textContent =
                                    newWidth +
                                    " × " +
                                    newHeight +
                                    " px";


                                resultFileSize.textContent =
                                    formatFileSize(
                                        blob.size
                                    );


                                resultSection.style.display =
                                    "grid";


                                downloadBtn.disabled =
                                    false;

                                resizeBtn.disabled =
                                    false;


                                status.textContent =
                                    "✅ Image resized successfully!";

                            },
                            outputType,
                            outputQuality
                        );

                    };


                img.onerror =
                    function () {

                        status.textContent =
                            "❌ Could not process this image.";

                        resizeBtn.disabled =
                            false;

                    };


                img.src =
                    event.target.result;

            };


        reader.readAsDataURL(
            selectedImage
        );

    }
);


/* =========================================
   DOWNLOAD
========================================= */

downloadBtn.addEventListener(
    "click",
    function () {

        if (!resizedBlob) {

            status.textContent =
                "⚠️ Resize the image first.";

            return;
        }


        const link =
            document.createElement("a");


        link.href =
            resizedURL;


        /* File extension */

        const extension =
            selectedImage.type ===
            "image/png"
                ? "png"
                : "jpg";


        link.download =
            "NovaTools-Resized." +
            extension;


        document.body.appendChild(link);


        link.click();


        link.remove();


        /* Download message */

        status.textContent =
            "⏳ Downloading...";


        setTimeout(
            function () {

                status.textContent =
                    "✅ Download successful!";

            },
            1500
        );


        setTimeout(
            function () {

                status.textContent =
                    "";

            },
            4500
        );

    }
);


/* =========================================
   CLEAR
========================================= */

clearBtn.addEventListener(
    "click",
    function () {

        selectedImage = null;

        resizedBlob = null;


        if (resizedURL) {

            URL.revokeObjectURL(
                resizedURL
            );

            resizedURL = null;

        }


        imageFile.value =
            "";


        previewImage.src =
            "";


        previewSection.style.display =
            "none";

        settingsSection.style.display =
            "none";

        resultSection.style.display =
            "none";


        resizeBtn.disabled =
            true;

        downloadBtn.disabled =
            true;


        widthInput.value =
            "";

        heightInput.value =
            "";


        originalDimensions.textContent =
            "0 × 0 px";


        resultOriginal.textContent =
            "-";

        resultNew.textContent =
            "-";

        resultFileSize.textContent =
            "-";


        aspectRatio.checked =
            true;


        status.textContent =
            "";

    }
);


/* =========================================
   FILE SIZE FORMAT
========================================= */

function formatFileSize(bytes) {

    if (bytes === 0) {

        return "0 Bytes";

    }


    const units = [
        "Bytes",
        "KB",
        "MB",
        "GB"
    ];


    const i =
        Math.floor(
            Math.log(bytes) /
            Math.log(1024)
        );


    return (
        parseFloat(
            (
                bytes /
                Math.pow(
                    1024,
                    i
                )
            ).toFixed(2)
        ) +
        " " +
        units[i]
    );

}


/* =========================================
   START
========================================= */

console.log(
    "🚀 NovaTools Image Resizer loaded successfully."
);