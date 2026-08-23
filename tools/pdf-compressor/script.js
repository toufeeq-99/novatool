/* =========================================
   NovaTools - PDF Compressor V2
========================================= */

const pdfInput = document.getElementById("pdfInput");
const uploadArea = document.getElementById("uploadArea");

const fileInfo = document.getElementById("fileInfo");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");

const removeFile = document.getElementById("removeFile");
const compressBtn = document.getElementById("compressBtn");

const progressSection = document.getElementById("progressSection");
const progressFill = document.getElementById("progressFill");
const progressPercent = document.getElementById("progressPercent");

const resultBox = document.getElementById("resultBox");
const originalSize = document.getElementById("originalSize");
const compressedSize = document.getElementById("compressedSize");
const reductionText = document.getElementById("reductionText");

const downloadBtn = document.getElementById("downloadBtn");

let selectedFile = null;
let compressedBlob = null;


/* =========================================
   PDF.JS
========================================= */

let pdfjsLib = null;

import(
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs"
)
.then((module) => {

    pdfjsLib = module;

    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";

})
.catch((error) => {

    console.error("PDF.js loading error:", error);

});


/* =========================================
   FORMAT SIZE
========================================= */

function formatFileSize(bytes) {

    if (bytes < 1024) {
        return bytes + " Bytes";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}


/* =========================================
   UPDATE PROGRESS
========================================= */

function updateProgress(value) {

    progressFill.style.width = value + "%";

    progressPercent.textContent =
        Math.round(value) + "%";
}


/* =========================================
   FILE SELECT
========================================= */

pdfInput.addEventListener("change", function () {

    const file = this.files[0];

    if (file) {
        handlePDF(file);
    }

});


/* =========================================
   HANDLE PDF
========================================= */

function handlePDF(file) {

    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {

        alert("Please select a valid PDF file.");

        pdfInput.value = "";

        return;
    }


    const maxSize =
        50 * 1024 * 1024;


    if (file.size > maxSize) {

        alert("Maximum PDF size is 50 MB.");

        pdfInput.value = "";

        return;
    }


    selectedFile = file;

    compressedBlob = null;


    fileName.textContent =
        file.name;

    fileSize.textContent =
        formatFileSize(file.size);


    fileInfo.style.display =
        "flex";

    compressBtn.disabled =
        false;

    resultBox.style.display =
        "none";

    progressSection.style.display =
        "none";

    updateProgress(0);
}


/* =========================================
   REMOVE FILE
========================================= */

removeFile.addEventListener("click", function () {

    selectedFile = null;

    compressedBlob = null;

    pdfInput.value = "";

    fileInfo.style.display = "none";

    resultBox.style.display = "none";

    progressSection.style.display = "none";

    compressBtn.disabled = true;

    updateProgress(0);

});


/* =========================================
   DRAG & DROP
========================================= */

uploadArea.addEventListener("dragover", function (e) {

    e.preventDefault();

    uploadArea.classList.add("dragover");

});


uploadArea.addEventListener("dragleave", function () {

    uploadArea.classList.remove("dragover");

});


uploadArea.addEventListener("drop", function (e) {

    e.preventDefault();

    uploadArea.classList.remove("dragover");

    const file =
        e.dataTransfer.files[0];

    if (file) {

        handlePDF(file);

        try {

            const dataTransfer =
                new DataTransfer();

            dataTransfer.items.add(file);

            pdfInput.files =
                dataTransfer.files;

        } catch (error) {

            console.log(error);

        }

    }

});


/* =========================================
   COMPRESSION SETTINGS
========================================= */

function getCompressionSettings() {

    const selected =
        document.querySelector(
            'input[name="compression"]:checked'
        );


    const level =
        selected
            ? selected.value
            : "medium";


    if (level === "low") {

        return {

            scale: 1.25,

            quality: 0.82

        };

    }


    if (level === "high") {

        return {

            scale: 0.75,

            quality: 0.45

        };

    }


    return {

        scale: 1.0,

        quality: 0.65

    };

}


/* =========================================
   COMPRESS PDF
========================================= */

compressBtn.addEventListener(
    "click",
    async function () {

        if (!selectedFile) {

            alert("Please select a PDF first.");

            return;
        }


        if (!pdfjsLib) {

            alert(
                "PDF engine is still loading. Please wait a moment and try again."
            );

            return;
        }


        if (
            typeof window.jspdf === "undefined"
        ) {

            alert(
                "PDF compression engine could not load."
            );

            return;
        }


        compressBtn.disabled = true;

        resultBox.style.display =
            "none";

        progressSection.style.display =
            "block";

        updateProgress(2);


        try {

            /*
             * IMPORTANT:
             * Every compression starts
             * from the ORIGINAL PDF.
             */

            const arrayBuffer =
                await selectedFile.arrayBuffer();


            updateProgress(5);


            const pdf =
                await pdfjsLib.getDocument({
                    data: arrayBuffer
                }).promise;


            const totalPages =
                pdf.numPages;


            const settings =
                getCompressionSettings();


            const { jsPDF } =
                window.jspdf;


            let outputPDF = null;


            for (
                let pageNumber = 1;
                pageNumber <= totalPages;
                pageNumber++
            ) {

                const page =
                    await pdf.getPage(
                        pageNumber
                    );


                const viewport =
                    page.getViewport({
                        scale: settings.scale
                    });


                const canvas =
                    document.createElement(
                        "canvas"
                    );


                const context =
                    canvas.getContext(
                        "2d",
                        {
                            alpha: false
                        }
                    );


                canvas.width =
                    Math.floor(
                        viewport.width
                    );


                canvas.height =
                    Math.floor(
                        viewport.height
                    );


                await page.render({

                    canvasContext: context,

                    viewport: viewport,

                    background: "white"

                }).promise;


                /*
                 * Convert page to JPEG.
                 */

                const imageData =
                    canvas.toDataURL(
                        "image/jpeg",
                        settings.quality
                    );


                /*
                 * PDF page size in points.
                 */

                const width =
                    viewport.width *
                    72 / 96;


                const height =
                    viewport.height *
                    72 / 96;


                if (!outputPDF) {

                    outputPDF =
                        new jsPDF({

                            orientation:
                                width > height
                                    ? "landscape"
                                    : "portrait",

                            unit: "pt",

                            format: [
                                width,
                                height
                            ],

                            compress: true

                        });

                } else {

                    outputPDF.addPage(
                        [width, height],
                        width > height
                            ? "landscape"
                            : "portrait"
                    );

                }


                outputPDF.addImage(

                    imageData,

                    "JPEG",

                    0,

                    0,

                    width,

                    height,

                    undefined,

                    "FAST"

                );


                /*
                 * Free canvas memory.
                 */

                canvas.width = 1;

                canvas.height = 1;


                const progress =
                    10 +
                    (
                        pageNumber /
                        totalPages
                    ) * 80;


                updateProgress(
                    progress
                );


                /*
                 * Allow browser UI to breathe.
                 */

                await new Promise(
                    resolve =>
                        setTimeout(
                            resolve,
                            10
                        )
                );

            }


            updateProgress(94);


            const pdfOutput =
                outputPDF.output(
                    "blob"
                );


            compressedBlob =
                pdfOutput;


            updateProgress(100);


            showResult();


        } catch (error) {

            console.error(
                "Compression error:",
                error
            );


            alert(
                "Could not compress this PDF. Try another PDF."
            );


            progressSection.style.display =
                "none";

        } finally {

            compressBtn.disabled =
                false;

        }

    }
);


/* =========================================
   SHOW RESULT
========================================= */

function showResult() {

    if (!compressedBlob) {
        return;
    }


    const original =
        selectedFile.size;


    const compressed =
        compressedBlob.size;


    originalSize.textContent =
        formatFileSize(original);


    compressedSize.textContent =
        formatFileSize(compressed);


    const reduction =
        (
            (original - compressed)
            / original
        ) * 100;


    if (reduction > 0) {

        reductionText.textContent =
            "PDF size reduced by " +
            reduction.toFixed(1) +
            "%";

    } else {

        reductionText.textContent =
            "This PDF could not be reduced further.";

    }


    resultBox.style.display =
        "block";

}


/* =========================================
   DOWNLOAD
========================================= */

downloadBtn.addEventListener(
    "click",
    function () {

        if (!compressedBlob) {

            alert(
                "Please compress the PDF first."
            );

            return;
        }


        const url =
            URL.createObjectURL(
                compressedBlob
            );


        const link =
            document.createElement("a");


        link.href = url;


        const name =
            selectedFile.name
                .replace(
                    /\.pdf$/i,
                    ""
                );


        link.download =
            name +
            "-compressed.pdf";


        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);


        setTimeout(
            function () {

                URL.revokeObjectURL(
                    url
                );

            },
            1000
        );

    }
);