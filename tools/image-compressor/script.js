/* =========================================
   NovaTools - Image Compressor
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

const originalSize =
    document.getElementById("originalSize");

const settingsSection =
    document.getElementById("settingsSection");

const quality =
    document.getElementById("quality");

const qualityValue =
    document.getElementById("qualityValue");

const resultSection =
    document.getElementById("resultSection");

const resultOriginal =
    document.getElementById("resultOriginal");

const resultCompressed =
    document.getElementById("resultCompressed");

const resultReduced =
    document.getElementById("resultReduced");

const compressBtn =
    document.getElementById("compressBtn");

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

let compressedBlob = null;

let compressedURL = null;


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


        /* Show original size */

        originalSize.textContent =
            formatFileSize(file.size);


        resultOriginal.textContent =
            formatFileSize(file.size);


        /* Preview */

        const reader =
            new FileReader();


        reader.onload =
            function (event) {

                previewImage.src =
                    event.target.result;

            };


        reader.readAsDataURL(file);


        /* Show sections */

        previewSection.style.display =
            "block";

        settingsSection.style.display =
            "block";


        resultSection.style.display =
            "none";


        /* Buttons */

        compressBtn.disabled =
            false;

        downloadBtn.disabled =
            true;


        /* Status */

        status.textContent =
            "✅ Image selected. Choose compression level.";

    }
);


/* =========================================
   QUALITY SLIDER
========================================= */

quality.addEventListener(
    "input",
    function () {

        qualityValue.textContent =
            quality.value + "%";

    }
);


/* =========================================
   COMPRESS IMAGE
========================================= */

compressBtn.addEventListener(
    "click",
    function () {

        if (!selectedImage) {

            status.textContent =
                "⚠️ Please select an image first.";

            return;
        }


        compressBtn.disabled = true;

        downloadBtn.disabled = true;


        status.textContent =
            "⏳ Compressing image...";


        const reader =
            new FileReader();


        reader.onload =
            function (event) {

                const img =
                    new Image();


                img.onload =
                    function () {

                        /* Create canvas */

                        const canvas =
                            document.createElement(
                                "canvas"
                            );


                        const ctx =
                            canvas.getContext(
                                "2d"
                            );


                        /* Original dimensions */

                        let width =
                            img.width;

                        let height =
                            img.height;


                        /*
                           Limit very large images
                           to 2000px
                        */

                        const maxSize =
                            2000;


                        if (
                            width > maxSize ||
                            height > maxSize
                        ) {

                            if (width > height) {

                                height =
                                    Math.round(
                                        height *
                                        maxSize /
                                        width
                                    );

                                width =
                                    maxSize;

                            } else {

                                width =
                                    Math.round(
                                        width *
                                        maxSize /
                                        height
                                    );

                                height =
                                    maxSize;

                            }

                        }


                        canvas.width =
                            width;

                        canvas.height =
                            height;


                        /* Draw image */

                        ctx.drawImage(
                            img,
                            0,
                            0,
                            width,
                            height
                        );


                        /*
                           PNG cannot use JPEG
                           transparency properly,
                           so output as JPEG.
                        */

                        const compressionQuality =
                            Number(
                                quality.value
                            ) / 100;


                        canvas.toBlob(
                            function (blob) {

                                if (!blob) {

                                    status.textContent =
                                        "❌ Compression failed.";

                                    compressBtn.disabled =
                                        false;

                                    return;
                                }


                                compressedBlob =
                                    blob;


                                /* Create URL */

                                if (compressedURL) {

                                    URL.revokeObjectURL(
                                        compressedURL
                                    );

                                }


                                compressedURL =
                                    URL.createObjectURL(
                                        blob
                                    );


                                /* Calculate reduction */

const original =
    selectedImage.size;

const compressed =
    blob.size;

const reduction =
    (
        (
            original - compressed
        ) /
        original
    ) * 100;


/* Show results */

resultCompressed.textContent =
    formatFileSize(compressed);


if (reduction >= 0) {

    resultReduced.textContent =
        reduction.toFixed(1) + "%";

} else {

    resultReduced.textContent =
        "Increased by " +
        Math.abs(reduction).toFixed(1) +
        "%";

}


                                resultSection.style.display =
                                    "block";


                                downloadBtn.disabled =
                                    false;


                                compressBtn.disabled =
                                    false;


                                status.textContent =
                                    "✅ Image compressed successfully!";


                            },
                            "image/jpeg",
                            compressionQuality
                        );

                    };


                img.onerror =
                    function () {

                        status.textContent =
                            "❌ Could not read this image.";

                        compressBtn.disabled =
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

        if (!compressedBlob) {

            status.textContent =
                "⚠️ Compress the image first.";

            return;
        }

        const link =
            document.createElement("a");

        link.href =
            compressedURL;

        link.download =
            "NovaTools-Compressed.jpg";

        document.body.appendChild(link);

        link.click();

        link.remove();

        status.textContent =
            "⏳ Downloading...";

        setTimeout(function () {

            status.textContent =
                "✅ Download successful!";

        }, 1500);

        setTimeout(function () {

            status.textContent =
                "";

        }, 4500);

    }
);


/* =========================================
   CLEAR
========================================= */

clearBtn.addEventListener(
    "click",
    function () {

        selectedImage = null;

        compressedBlob = null;


        if (compressedURL) {

            URL.revokeObjectURL(
                compressedURL
            );

            compressedURL = null;

        }


        imageFile.value = "";


        previewImage.src = "";


        previewSection.style.display =
            "none";


        settingsSection.style.display =
            "none";


        resultSection.style.display =
            "none";


        compressBtn.disabled =
            true;

        downloadBtn.disabled =
            true;


        originalSize.textContent =
            "0 KB";


        resultOriginal.textContent =
            "-";

        resultCompressed.textContent =
            "-";

        resultReduced.textContent =
            "-";


        quality.value =
            70;

        qualityValue.textContent =
            "70%";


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
                Math.pow(1024, i)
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
    "🚀 NovaTools Image Compressor loaded successfully."
);